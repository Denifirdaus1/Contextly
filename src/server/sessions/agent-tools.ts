import "server-only";

import { estimateTextTokens } from "@/features/session/context-file-policy";
import { getSupabaseAdmin } from "@/server/supabase/admin";

export async function getSessionAgentState(sessionId: string, appUserId: string) {
  const supabase = getSupabaseAdmin();

  const [session, sources, chunks, vocabulary, grammar, practice, review, weaknesses, jobs] = await Promise.all([
    supabase
      .from("learning_sessions")
      .select("id,title,status,target_language,native_language,learning_focus")
      .eq("id", sessionId)
      .eq("app_user_id", appUserId)
      .single(),
    supabase
      .from("source_documents")
      .select("id,title,source_type,detected_language,modality,processing_strategy,token_estimate,created_at")
      .eq("session_id", sessionId)
      .eq("app_user_id", appUserId)
      .order("created_at", { ascending: false }),
    supabase
      .from("document_chunks")
      .select("id,topic,skill,difficulty,question_potential")
      .eq("session_id", sessionId)
      .eq("app_user_id", appUserId),
    supabase
      .from("extracted_vocabulary")
      .select("id,term,translation,difficulty")
      .eq("session_id", sessionId)
      .eq("app_user_id", appUserId)
      .limit(20),
    supabase
      .from("grammar_patterns")
      .select("id,title,pattern,difficulty")
      .eq("session_id", sessionId)
      .eq("app_user_id", appUserId)
      .limit(20),
    supabase
      .from("practice_items")
      .select("id,widget_type,difficulty,skill,status")
      .eq("session_id", sessionId)
      .eq("app_user_id", appUserId),
    supabase
      .from("review_queue")
      .select("id,status,due_at,priority")
      .eq("session_id", sessionId)
      .eq("app_user_id", appUserId),
    supabase
      .from("weakness_items")
      .select("id,weakness_type,label,severity,status")
      .eq("session_id", sessionId)
      .eq("app_user_id", appUserId),
    supabase
      .from("extraction_jobs")
      .select("id,status,error_message,created_at,completed_at")
      .eq("session_id", sessionId)
      .eq("app_user_id", appUserId)
      .order("created_at", { ascending: false })
      .limit(3),
  ]);

  for (const result of [session, sources, chunks, vocabulary, grammar, practice, review, weaknesses, jobs]) {
    if (result.error) {
      throw new Error(`Failed to read session agent state: ${result.error.message}`);
    }
  }

  return {
    session: session.data,
    counts: {
      sources: sources.data?.length ?? 0,
      chunks: chunks.data?.length ?? 0,
      vocabulary: vocabulary.data?.length ?? 0,
      grammarPatterns: grammar.data?.length ?? 0,
      practiceItems: practice.data?.length ?? 0,
      reviewQueue: review.data?.length ?? 0,
      weaknesses: weaknesses.data?.length ?? 0,
    },
    sources: sources.data ?? [],
    sampleVocabulary: vocabulary.data ?? [],
    sampleGrammar: grammar.data ?? [],
    recentJobs: jobs.data ?? [],
  };
}

export async function addContextToSession(input: {
  sessionId: string;
  appUserId: string;
  title: string;
  content: string;
  detectedLanguage?: string | null;
}) {
  const supabase = getSupabaseAdmin();
  const tokenEstimate = estimateTextTokens(input.content);
  const result = await supabase
    .from("source_documents")
    .insert({
      app_user_id: input.appUserId,
      session_id: input.sessionId,
      source_type: "paste",
      title: input.title,
      content_text: input.content,
      modality: "text",
      processing_strategy: "text_direct",
      token_estimate: tokenEstimate,
      detected_language: input.detectedLanguage ?? null,
      metadata: {
        source: "ai_sidepanel_add_context",
      },
    })
    .select("id,title,source_type")
    .single();

  if (result.error || !result.data) {
    throw new Error(`Failed to add context: ${result.error?.message ?? "No row returned"}`);
  }

  const sessionResult = await supabase
    .from("learning_sessions")
    .select("context_token_estimate")
    .eq("id", input.sessionId)
    .eq("app_user_id", input.appUserId)
    .single();

  if (!sessionResult.error) {
    await supabase
      .from("learning_sessions")
      .update({
        context_token_estimate: (sessionResult.data.context_token_estimate ?? 0) + tokenEstimate,
        last_activity_at: new Date().toISOString(),
      })
      .eq("id", input.sessionId)
      .eq("app_user_id", input.appUserId);
  }

  return result.data;
}
