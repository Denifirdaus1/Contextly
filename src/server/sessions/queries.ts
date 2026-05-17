import "server-only";

import { getCurrentAppUser } from "@/server/contextly-test-user/get-current-app-user";
import { getSupabaseAdmin } from "@/server/supabase/admin";

export async function getSessionWorkspace(sessionId: string) {
  const user = await getCurrentAppUser();
  const supabase = getSupabaseAdmin();

  const sessionResult = await supabase
    .from("learning_sessions")
    .select(
      "id,title,status,target_language,native_language,learning_focus,initial_prompt,context_token_estimate,last_activity_at,created_at,metadata",
    )
    .eq("id", sessionId)
    .eq("app_user_id", user.id)
    .single();

  if (sessionResult.error || !sessionResult.data) {
    throw new Error(`Session not found for current user: ${sessionResult.error?.message ?? sessionId}`);
  }

  const [messages, errorLogs, sources, chunks, jobs, vocabulary, grammar, practiceItems, reviewQueue, weaknesses] = await Promise.all([
    supabase
      .from("chat_messages")
      .select("id,role,content,token_estimate,created_at")
      .eq("session_id", sessionId)
      .eq("app_user_id", user.id)
      .order("created_at", { ascending: true })
      .limit(20),
    supabase
      .from("chat_messages")
      .select("id,content,metadata,created_at")
      .eq("session_id", sessionId)
      .eq("app_user_id", user.id)
      .eq("role", "tool")
      .order("created_at", { ascending: false })
      .limit(10),
    supabase
      .from("source_documents")
      .select(
        "id,title,source_type,detected_language,file_name,mime_type,file_size_bytes,modality,processing_strategy,token_estimate,storage_path,created_at",
      )
      .eq("session_id", sessionId)
      .eq("app_user_id", user.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("document_chunks")
      .select("id,topic,skill,language,difficulty,question_potential,token_count")
      .eq("session_id", sessionId)
      .eq("app_user_id", user.id)
      .order("chunk_index", { ascending: true }),
    supabase
      .from("extraction_jobs")
      .select("id,status,error_message,input_snapshot,started_at,completed_at,created_at")
      .eq("session_id", sessionId)
      .eq("app_user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(3),
    supabase
      .from("extracted_vocabulary")
      .select("id,term,translation,part_of_speech,article,difficulty")
      .eq("session_id", sessionId)
      .eq("app_user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(12),
    supabase
      .from("grammar_patterns")
      .select("id,title,difficulty,pattern")
      .eq("session_id", sessionId)
      .eq("app_user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(12),
    supabase
      .from("practice_items")
      .select("id,widget_type,difficulty,skill,status")
      .eq("session_id", sessionId)
      .eq("app_user_id", user.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("review_queue")
      .select("id,status,due_at,priority")
      .eq("session_id", sessionId)
      .eq("app_user_id", user.id)
      .order("due_at", { ascending: true }),
    supabase
      .from("weakness_items")
      .select("id,weakness_type,label,severity,status")
      .eq("session_id", sessionId)
      .eq("app_user_id", user.id)
      .order("severity", { ascending: false }),
  ]);

  for (const result of [messages, errorLogs, sources, chunks, jobs, vocabulary, grammar, practiceItems, reviewQueue, weaknesses]) {
    if (result.error) {
      throw new Error(`Failed to load session workspace: ${result.error.message}`);
    }
  }

  return {
    user,
    session: sessionResult.data,
    messages: messages.data ?? [],
    errorLogs: errorLogs.data ?? [],
    sources: sources.data ?? [],
    chunks: chunks.data ?? [],
    jobs: jobs.data ?? [],
    vocabulary: vocabulary.data ?? [],
    grammar: grammar.data ?? [],
    practiceItems: practiceItems.data ?? [],
    reviewQueue: reviewQueue.data ?? [],
    weaknesses: weaknesses.data ?? [],
  };
}
