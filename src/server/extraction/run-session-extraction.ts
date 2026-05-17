import "server-only";

import { embedMany, generateText, Output, type FilePart, type LanguageModelUsage, type ModelMessage } from "ai";

import { embeddingModel, extractionModel } from "@/ai/models";
import { CONTEXTLY_EXTRACTION_SYSTEM_PROMPT } from "@/ai/prompts/contextly-extraction-system";
import { sessionExtractionSchema, type SessionExtraction } from "@/ai/schemas/session-extraction";
import { CONTEXTLY_SOURCE_BUCKET, estimateSourceTokens, estimateTextTokens } from "@/features/session/context-file-policy";
import { getCurrentAppUser } from "@/server/contextly-test-user/get-current-app-user";
import { chunkContextSource, type ContextChunk } from "@/server/extraction/chunk-context";
import { logAppError } from "@/server/logging/error-log";
import { getSupabaseAdmin } from "@/server/supabase/admin";

type SourceDocument = {
  id: string;
  title: string;
  source_type: string;
  content_text: string | null;
  storage_bucket: string | null;
  storage_path: string | null;
  file_name: string | null;
  mime_type: string | null;
  file_size_bytes: number | null;
  modality: string | null;
  processing_strategy: string | null;
  token_estimate: number | null;
};

type PersistedChunk = ContextChunk & {
  id: string;
};

type SessionAnalysis = {
  extraction: SessionExtraction;
  usage: LanguageModelUsage;
};

export async function runSessionExtraction(sessionId: string) {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error("OPENAI_API_KEY is required before Contextly can run real AI analysis.");
  }

  const user = await getCurrentAppUser();
  const supabase = getSupabaseAdmin();

  const sessionResult = await supabase
    .from("learning_sessions")
    .select("id,title,target_language,native_language,learning_focus,initial_prompt")
    .eq("id", sessionId)
    .eq("app_user_id", user.id)
    .single();

  if (sessionResult.error || !sessionResult.data) {
    throw new Error(`Cannot extract unknown session: ${sessionResult.error?.message ?? sessionId}`);
  }

  const sourcesResult = await supabase
    .from("source_documents")
    .select(
      "id,title,source_type,content_text,storage_bucket,storage_path,file_name,mime_type,file_size_bytes,modality,processing_strategy,token_estimate",
    )
    .eq("session_id", sessionId)
    .eq("app_user_id", user.id)
    .order("created_at", { ascending: true });

  if (sourcesResult.error) {
    throw new Error(`Failed to load source documents: ${sourcesResult.error.message}`);
  }

  const sources = (sourcesResult.data ?? []).filter(isUsableSource);

  if (sources.length === 0) {
    throw new Error("No source context found for this session.");
  }

  const jobResult = await supabase
    .from("extraction_jobs")
    .insert({
      app_user_id: user.id,
      session_id: sessionId,
      status: "processing",
      started_at: new Date().toISOString(),
      input_snapshot: {
        source_count: sources.length,
        source_ids: sources.map((source) => source.id),
        modalities: sources.map((source) => source.modality ?? "text"),
        context_token_estimate: sources.reduce((sum, source) => sum + estimateSourceTokenCount(source), 0),
      },
    })
    .select("id")
    .single();

  if (jobResult.error || !jobResult.data) {
    throw new Error(`Failed to create extraction job: ${jobResult.error?.message ?? "No row returned"}`);
  }

  const jobId = jobResult.data.id;

  try {
    await updateSessionStatus(sessionId, user.id, "extracting");
    await clearDerivedSessionData(sessionId, user.id);

    const chunks = buildContextChunks(sources);
    const analysis = await analyzeSessionContext(sessionResult.data, sources, chunks);
    const aiExtraction = analysis.extraction;
    const chunksForPersistence = applyExtractedChunkText(chunks, aiExtraction);
    const embeddings = await embedMany({
      model: embeddingModel,
      values: chunksForPersistence.map((chunk) => chunk.content),
    });

    const persistedChunks = await persistChunks(sessionId, user.id, chunksForPersistence, aiExtraction, embeddings.embeddings);
    await persistExtractionOutputs(sessionId, user.id, aiExtraction, persistedChunks);
    await persistExtractionAssistantMessage(sessionId, user.id, aiExtraction, jobId, analysis.usage);

    await supabase
      .from("extraction_jobs")
      .update({
        status: "completed",
        completed_at: new Date().toISOString(),
        input_snapshot: {
          source_count: sources.length,
          source_ids: sources.map((source) => source.id),
          modalities: sources.map((source) => source.modality ?? "text"),
          context_token_estimate: sources.reduce((sum, source) => sum + estimateSourceTokenCount(source), 0),
          model: process.env.CONTEXTLY_EXTRACTION_MODEL || "gpt-5.5",
          usage: toJsonSafe(analysis.usage),
        },
      })
      .eq("id", jobId)
      .eq("app_user_id", user.id);

    await supabase
      .from("learning_sessions")
      .update({
        title: aiExtraction.sessionTitle || sessionResult.data.title,
        target_language: aiExtraction.detectedLanguage || sessionResult.data.target_language,
        status: "ready",
        metadata: {
          summary: aiExtraction.summary,
          extraction_job_id: jobId,
          model: process.env.CONTEXTLY_EXTRACTION_MODEL || "gpt-5.5",
          usage: toJsonSafe(analysis.usage),
          source_count: sources.length,
        },
        context_token_estimate:
          analysis.usage.inputTokens ?? sources.reduce((sum, source) => sum + estimateSourceTokenCount(source), 0),
        last_activity_at: new Date().toISOString(),
      })
      .eq("id", sessionId)
      .eq("app_user_id", user.id);

    return {
      jobId,
      chunks: chunks.length,
      vocabulary: aiExtraction.vocabulary.length,
      grammarPatterns: aiExtraction.grammarPatterns.length,
      practiceItems: aiExtraction.practiceItems.length,
      weaknessTags: aiExtraction.weaknessTags.length,
    };
  } catch (error) {
    await logAppError({
      appUserId: user.id,
      sessionId,
      source: "context_extraction",
      message: "Contextly AI extraction failed.",
      error,
      metadata: {
        extraction_job_id: jobId,
      },
    });

    await supabase
      .from("extraction_jobs")
      .update({
        status: "failed",
        error_message: error instanceof Error ? error.message : "Unknown extraction error",
        completed_at: new Date().toISOString(),
      })
      .eq("id", jobId)
      .eq("app_user_id", user.id);

    await updateSessionStatus(sessionId, user.id, "brainstorming");
    throw error;
  }
}

async function analyzeSessionContext(
  session: {
    title: string;
    target_language: string | null;
    native_language: string | null;
    learning_focus: string[] | null;
  },
  sources: SourceDocument[],
  chunks: ContextChunk[],
): Promise<SessionAnalysis> {
  const messages: ModelMessage[] = [
    {
      role: "user",
      content: [
        {
          type: "text",
          text: JSON.stringify(
            {
              task:
                "Analyze this Contextly session. Text chunks are included inline. PDF/image source anchors refer to attached files in this same message.",
              session,
              sources: sources.map((source) => ({
                id: source.id,
                title: source.title,
                sourceType: source.source_type,
                modality: source.modality,
                processingStrategy: source.processing_strategy,
                mimeType: source.mime_type,
                tokenEstimate: estimateSourceTokenCount(source),
              })),
              chunks: chunks.map((chunk) => ({
                sourceId: chunk.sourceId,
                chunkIndex: chunk.chunkIndex,
                content: chunk.content,
              })),
            },
            null,
            2,
          ),
        },
        ...(await buildSourceFileParts(sources)),
      ],
    },
  ];

  const result = await generateText({
    model: extractionModel,
    output: Output.object({ schema: sessionExtractionSchema }),
    system: CONTEXTLY_EXTRACTION_SYSTEM_PROMPT,
    messages,
    providerOptions: {
      openai: {
        reasoningEffort: "medium",
        textVerbosity: "medium",
      },
    },
  });

  return {
    extraction: result.output,
    usage: result.totalUsage,
  };
}

function buildContextChunks(sources: SourceDocument[]) {
  return sources.flatMap((source) => {
    if (source.content_text?.trim()) {
      return chunkContextSource(source.id, source.content_text);
    }

    return [
      {
        sourceId: source.id,
        chunkIndex: 0,
        content: [
          `Multimodal source anchor: ${source.title}`,
          `sourceId: ${source.id}`,
          `modality: ${source.modality ?? "unknown"}`,
          `mimeType: ${source.mime_type ?? "unknown"}`,
          "The attached file is the source of truth for this chunk.",
        ].join("\n"),
        tokenCount: estimateSourceTokenCount(source),
      },
    ];
  });
}

function applyExtractedChunkText(chunks: ContextChunk[], extraction: SessionExtraction) {
  return chunks.map((chunk) => {
    if (!chunk.content.startsWith("Multimodal source anchor:")) {
      return chunk;
    }

    const metadata = extraction.chunkMetadata.find(
      (item) => item.sourceId === chunk.sourceId && item.chunkIndex === chunk.chunkIndex,
    );
    const extractedText = metadata?.extractedText?.trim();

    if (!extractedText) {
      return chunk;
    }

    return {
      ...chunk,
      content: extractedText,
      tokenCount: estimateTextTokens(extractedText),
    };
  });
}

async function buildSourceFileParts(sources: SourceDocument[]) {
  const supabase = getSupabaseAdmin();
  const parts: Array<FilePart | { type: "text"; text: string }> = [];

  for (const source of sources.filter(isStoredModelSource)) {
    const bucket = source.storage_bucket ?? CONTEXTLY_SOURCE_BUCKET;
    const path = source.storage_path;

    if (!path) {
      throw new Error(`Source ${source.id} is missing its storage path.`);
    }

    const fileResult = await supabase.storage.from(bucket).download(path);

    if (fileResult.error || !fileResult.data) {
      throw new Error(`Failed to download source file ${source.title}: ${fileResult.error?.message ?? "No file"}`);
    }

    parts.push({
      type: "text",
      text: [
        `Attached file for sourceId ${source.id}, chunkIndex 0.`,
        `Title: ${source.title}.`,
        `Modality: ${source.modality ?? "unknown"}.`,
        "Read this file directly and bind every extracted item back to that sourceId and chunkIndex.",
      ].join(" "),
    });
    parts.push({
      type: "file",
      data: Buffer.from(await fileResult.data.arrayBuffer()),
      filename: source.file_name ?? source.title,
      mediaType: source.mime_type ?? fallbackMediaType(source),
    });
  }

  return parts;
}

function isUsableSource(source: SourceDocument): source is SourceDocument {
  return Boolean(source.content_text?.trim() || (source.storage_path && source.processing_strategy !== "text_direct"));
}

function isStoredModelSource(source: SourceDocument) {
  return Boolean(
    source.storage_path &&
      (source.processing_strategy === "model_pdf" || source.processing_strategy === "model_vision"),
  );
}

function estimateSourceTokenCount(source: SourceDocument) {
  return (
    source.token_estimate ??
    estimateSourceTokens({
      modality: source.modality === "pdf" || source.modality === "image" || source.modality === "markdown" ? source.modality : "text",
      sizeBytes: source.file_size_bytes ?? source.content_text?.length ?? 0,
      text: source.content_text,
    })
  );
}

function fallbackMediaType(source: SourceDocument) {
  if (source.modality === "pdf") {
    return "application/pdf";
  }

  if (source.modality === "image") {
    return "image/png";
  }

  return "text/plain";
}

async function clearDerivedSessionData(sessionId: string, appUserId: string) {
  const supabase = getSupabaseAdmin();

  const tables = [
    "review_queue",
    "practice_attempts",
    "practice_items",
    "weakness_items",
    "extracted_vocabulary",
    "grammar_patterns",
    "document_chunks",
  ];

  for (const table of tables) {
    const result = await supabase.from(table).delete().eq("session_id", sessionId).eq("app_user_id", appUserId);

    if (result.error) {
      throw new Error(`Failed to clear ${table}: ${result.error.message}`);
    }
  }
}

async function persistChunks(
  sessionId: string,
  appUserId: string,
  chunks: ContextChunk[],
  extraction: SessionExtraction,
  embeddings: number[][],
): Promise<PersistedChunk[]> {
  const supabase = getSupabaseAdmin();

  const chunkRows = chunks.map((chunk, index) => {
    const metadata = extraction.chunkMetadata.find(
      (item) => item.sourceId === chunk.sourceId && item.chunkIndex === chunk.chunkIndex,
    );

    return {
      app_user_id: appUserId,
      session_id: sessionId,
      source_id: chunk.sourceId,
      chunk_index: chunk.chunkIndex,
      content: chunk.content,
      token_count: chunk.tokenCount,
      topic: metadata?.topic ?? null,
      skill: metadata?.skill ?? null,
      language: metadata?.language ?? extraction.detectedLanguage,
      difficulty: metadata?.difficulty ?? null,
      grammar_focus: metadata?.grammarFocus ?? [],
      vocabulary_focus: metadata?.vocabularyFocus ?? [],
      question_potential: metadata?.questionPotential ?? null,
      metadata: {
        extraction: "ai_sdk_generate_object",
      },
      embedding: embeddings[index],
    };
  });

  const result = await supabase
    .from("document_chunks")
    .insert(chunkRows)
    .select("id,source_id,chunk_index,content,token_count");

  if (result.error || !result.data) {
    throw new Error(`Failed to persist chunks: ${result.error?.message ?? "No rows returned"}`);
  }

  return result.data.map((row) => ({
    id: row.id,
    sourceId: row.source_id,
    chunkIndex: row.chunk_index,
    content: row.content,
    tokenCount: row.token_count ?? 0,
  }));
}

async function persistExtractionOutputs(
  sessionId: string,
  appUserId: string,
  extraction: SessionExtraction,
  chunks: PersistedChunk[],
) {
  const supabase = getSupabaseAdmin();
  const chunkIdFor = (sourceId: string, chunkIndex: number) =>
    chunks.find((chunk) => chunk.sourceId === sourceId && chunk.chunkIndex === chunkIndex)?.id ?? null;

  if (extraction.vocabulary.length > 0) {
    const vocabularyResult = await supabase.from("extracted_vocabulary").insert(
      extraction.vocabulary.map((item) => ({
        app_user_id: appUserId,
        session_id: sessionId,
        source_id: item.sourceId,
        chunk_id: chunkIdFor(item.sourceId, item.chunkIndex),
        term: item.term,
        translation: item.translation,
        part_of_speech: item.partOfSpeech,
        article: item.article,
        plural_form: item.pluralForm,
        example_sentence: item.exampleSentence,
        difficulty: item.difficulty,
        confidence: item.confidence,
      })),
    );

    if (vocabularyResult.error) {
      throw new Error(`Failed to persist vocabulary: ${vocabularyResult.error.message}`);
    }
  }

  if (extraction.grammarPatterns.length > 0) {
    const grammarResult = await supabase.from("grammar_patterns").insert(
      extraction.grammarPatterns.map((item) => ({
        app_user_id: appUserId,
        session_id: sessionId,
        source_id: item.sourceId,
        chunk_id: chunkIdFor(item.sourceId, item.chunkIndex),
        title: item.title,
        explanation: item.explanation,
        pattern: item.pattern,
        examples: item.examples,
        difficulty: item.difficulty,
        confidence: item.confidence,
      })),
    );

    if (grammarResult.error) {
      throw new Error(`Failed to persist grammar patterns: ${grammarResult.error.message}`);
    }
  }

  if (extraction.practiceItems.length > 0) {
    const practiceResult = await supabase
      .from("practice_items")
      .insert(
        extraction.practiceItems.map((item) => ({
          app_user_id: appUserId,
          session_id: sessionId,
          source_id: item.sourceId,
          chunk_id: chunkIdFor(item.sourceId, item.chunkIndex),
          widget_type: item.widgetType,
          prompt: item.prompt,
          answer: item.answer,
          choices: item.choices,
          explanation: item.explanation,
          difficulty: item.difficulty,
          skill: item.skill,
          metadata: {
            review_priority: item.reviewPriority ?? 50,
          },
        })),
      )
      .select("id,metadata");

    if (practiceResult.error || !practiceResult.data) {
      throw new Error(`Failed to persist practice items: ${practiceResult.error?.message ?? "No rows returned"}`);
    }

    const reviewResult = await supabase.from("review_queue").insert(
      practiceResult.data.map((item) => ({
        app_user_id: appUserId,
        session_id: sessionId,
        practice_item_id: item.id,
        priority: Number((item.metadata as { review_priority?: number } | null)?.review_priority ?? 50),
        status: "due",
      })),
    );

    if (reviewResult.error) {
      throw new Error(`Failed to persist review queue: ${reviewResult.error.message}`);
    }
  }

  if (extraction.weaknessTags.length > 0) {
    const weaknessResult = await supabase.from("weakness_items").insert(
      extraction.weaknessTags.map((item) => ({
        app_user_id: appUserId,
        session_id: sessionId,
        weakness_type: item.weaknessType,
        label: item.label,
        severity: item.severity,
        recommendation: item.recommendation,
        evidence: [],
      })),
    );

    if (weaknessResult.error) {
      throw new Error(`Failed to persist weakness tags: ${weaknessResult.error.message}`);
    }
  }
}

async function persistExtractionAssistantMessage(
  sessionId: string,
  appUserId: string,
  extraction: SessionExtraction,
  jobId: string,
  usage: LanguageModelUsage,
) {
  const supabase = getSupabaseAdmin();
  const content = [
    extraction.summary,
    "",
    `Generated ${extraction.vocabulary.length} vocabulary items, ${extraction.grammarPatterns.length} grammar patterns, and ${extraction.practiceItems.length} practice items.`,
  ].join("\n");
  const tokenEstimate = estimateTextTokens(content);

  const result = await supabase.from("chat_messages").insert({
    app_user_id: appUserId,
    session_id: sessionId,
    role: "assistant",
    content,
    parts: [{ type: "text", text: content }],
    token_estimate: usage.outputTokens ?? tokenEstimate,
    metadata: {
      source: "context_extraction",
      extraction_job_id: jobId,
      model: process.env.CONTEXTLY_EXTRACTION_MODEL || "gpt-5.5",
      usage: toJsonSafe(usage),
    },
  });

  if (result.error) {
    throw new Error(`Failed to persist extraction assistant message: ${result.error.message}`);
  }
}

async function updateSessionStatus(sessionId: string, appUserId: string, status: string) {
  const supabase = getSupabaseAdmin();
  const result = await supabase
    .from("learning_sessions")
    .update({
      status,
      last_activity_at: new Date().toISOString(),
    })
    .eq("id", sessionId)
    .eq("app_user_id", appUserId);

  if (result.error) {
    throw new Error(`Failed to update session status: ${result.error.message}`);
  }
}

function toJsonSafe<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}
