"use server";

import { randomUUID } from "node:crypto";

import {
  CONTEXTLY_SOURCE_BUCKET,
  MAX_CONTEXT_FILES,
  estimateSourceTokens,
  estimateTextTokens,
  resolveContextFile,
  sanitizeStorageFileName,
} from "@/features/session/context-file-policy";
import { resolveLearningFocus } from "@/features/session/session-preferences";
import { createSessionTitle } from "@/features/session/session-title";
import { getCurrentAppUser } from "@/server/contextly-test-user/get-current-app-user";
import { logAppError } from "@/server/logging/error-log";
import { getSupabaseAdmin } from "@/server/supabase/admin";

export type CreateLearningSessionResult =
  | { ok: true; sessionId: string }
  | { ok: false; error: string };

export async function createLearningSessionAction(formData: FormData): Promise<CreateLearningSessionResult> {
  try {
    const sessionId = await createLearningSession(formData);
    return { ok: true, sessionId };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Failed to create learning session.",
    };
  }
}

async function createLearningSession(formData: FormData) {
  const prompt = String(formData.get("prompt") ?? "").trim();
  const targetLanguage = String(formData.get("targetLanguage") ?? "").trim() || null;
  const nativeLanguage = String(formData.get("nativeLanguage") ?? "").trim() || null;
  const learningFocus = resolveLearningFocus(formData.get("learningFocus"));
  const uploadedFiles = formData
    .getAll("contextFiles")
    .filter((file): file is File => file instanceof File && file.size > 0);
  const user = await getCurrentAppUser();
  let sessionId: string | null = null;

  try {
    if (prompt.length < 3 && uploadedFiles.length === 0) {
      throw new Error("A message or supported context file is required.");
    }

    if (uploadedFiles.length > MAX_CONTEXT_FILES) {
      throw new Error(`Contextly supports a maximum of ${MAX_CONTEXT_FILES} uploaded files per session.`);
    }

    const uploads = await Promise.all(uploadedFiles.map((file) => prepareContextUpload(file)));
    const promptTokenEstimate = estimateTextTokens(prompt);
    const contextTokenEstimate = promptTokenEstimate + uploads.reduce((sum, upload) => sum + upload.tokenEstimate, 0);
    const primaryContext =
      [
        prompt,
        ...uploads.map((upload) => upload.text ?? `[Uploaded ${upload.resolved.modality}: ${upload.fileName}]`),
      ]
        .filter(Boolean)
        .join("\n\n") || null;

    const supabase = getSupabaseAdmin();

    const sessionResult = await supabase
      .from("learning_sessions")
      .insert({
        app_user_id: user.id,
        title: createSessionTitle(prompt || uploads[0]?.fileName || "New Contextly session"),
        target_language: targetLanguage,
        native_language: nativeLanguage,
        learning_focus: learningFocus,
        initial_prompt: primaryContext,
        context_token_estimate: contextTokenEstimate,
        status: "brainstorming",
        metadata: {
          entry: "home_chat_entry",
          app: "Contextly",
          source_modalities: uploads.map((upload) => upload.resolved.modality),
          upload_count: uploads.length,
        },
      })
      .select("id")
      .single();

    if (sessionResult.error || !sessionResult.data) {
      throw new Error(`Failed to create learning session: ${sessionResult.error?.message ?? "No row returned"}`);
    }

    const createdSessionId = sessionResult.data.id;
    sessionId = createdSessionId;
    const messageParts: unknown[] = [];
    const sourceIds: string[] = [];

    if (prompt) {
      const sourceResult = await supabase
        .from("source_documents")
        .insert({
          app_user_id: user.id,
          session_id: createdSessionId,
          source_type: "prompt",
          title: "Initial learning context",
          content_text: prompt,
          modality: "text",
          processing_strategy: "text_direct",
          token_estimate: promptTokenEstimate,
          detected_language: targetLanguage,
          metadata: {
            source: "home_chat_entry",
          },
        })
        .select("id")
        .single();

      if (sourceResult.error || !sourceResult.data) {
        throw new Error(`Failed to persist initial source context: ${sourceResult.error?.message ?? "No row returned"}`);
      }

      sourceIds.push(sourceResult.data.id);
      messageParts.push({ type: "text", text: prompt, tokenEstimate: promptTokenEstimate });
    }

    const uploadedStoragePaths: string[] = [];

    for (const upload of uploads) {
      const storagePath = `${user.id}/${createdSessionId}/${randomUUID()}-${sanitizeStorageFileName(upload.fileName)}`;
      const storageResult = await supabase.storage.from(CONTEXTLY_SOURCE_BUCKET).upload(storagePath, upload.bytes, {
        contentType: upload.resolved.mediaType,
        upsert: false,
      });

      if (storageResult.error) {
        throw new Error(`Failed to upload source file to Supabase Storage: ${storageResult.error.message}`);
      }

      uploadedStoragePaths.push(storagePath);

      const uploadSourceResult = await supabase
        .from("source_documents")
        .insert({
          app_user_id: user.id,
          session_id: createdSessionId,
          source_type: upload.resolved.sourceType,
          title: upload.fileName,
          content_text: upload.text,
          storage_bucket: CONTEXTLY_SOURCE_BUCKET,
          storage_path: storagePath,
          file_name: upload.fileName,
          mime_type: upload.resolved.mediaType,
          file_size_bytes: upload.sizeBytes,
          modality: upload.resolved.modality,
          processing_strategy: upload.resolved.processingStrategy,
          token_estimate: upload.tokenEstimate,
          detected_language: targetLanguage,
          metadata: {
            source: "home_file_upload",
          },
        })
        .select("id")
        .single();

      if (uploadSourceResult.error || !uploadSourceResult.data) {
        await supabase.storage.from(CONTEXTLY_SOURCE_BUCKET).remove(uploadedStoragePaths);
        throw new Error(`Failed to persist uploaded context file: ${uploadSourceResult.error?.message ?? "No row returned"}`);
      }

      sourceIds.push(uploadSourceResult.data.id);
      messageParts.push({
        type: "file",
        sourceId: uploadSourceResult.data.id,
        fileName: upload.fileName,
        mediaType: upload.resolved.mediaType,
        modality: upload.resolved.modality,
        tokenEstimate: upload.tokenEstimate,
      });
    }

    const messageResult = await supabase.from("chat_messages").insert({
      app_user_id: user.id,
      session_id: createdSessionId,
      role: "user",
      content: prompt || `Uploaded ${uploads.length} source file${uploads.length === 1 ? "" : "s"}`,
      parts: messageParts,
      token_estimate: contextTokenEstimate,
      metadata: {
        source: "home_chat_entry",
        source_ids: sourceIds,
      },
    });

    if (messageResult.error) {
      throw new Error(`Failed to persist first chat message: ${messageResult.error.message}`);
    }

    return createdSessionId;
  } catch (error) {
    await logAppError({
      appUserId: user.id,
      sessionId,
      source: "session_creation",
      message: "Failed to create Contextly session from chat composer.",
      error,
    });
    throw error;
  }
}

async function prepareContextUpload(file: File) {
  const resolved = resolveContextFile({ name: file.name, type: file.type, size: file.size });
  const bytes = Buffer.from(await file.arrayBuffer());
  const text = resolved.processingStrategy === "text_direct" ? new TextDecoder().decode(bytes) : null;
  const tokenEstimate = estimateSourceTokens({
    modality: resolved.modality,
    sizeBytes: file.size,
    text,
  });

  return {
    fileName: file.name,
    sizeBytes: file.size,
    bytes,
    resolved,
    text,
    tokenEstimate,
  };
}
