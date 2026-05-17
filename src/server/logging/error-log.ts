import "server-only";

import { getSupabaseAdmin } from "@/server/supabase/admin";

type LogAppErrorInput = {
  appUserId?: string | null;
  sessionId?: string | null;
  source: string;
  message: string;
  error?: unknown;
  metadata?: Record<string, unknown>;
};

export async function logAppError(input: LogAppErrorInput) {
  const details = serializeError(input.error);

  console.error(`[Contextly:${input.source}] ${input.message}`, details);

  if (!input.appUserId || !input.sessionId) {
    return;
  }

  try {
    const result = await getSupabaseAdmin().from("chat_messages").insert({
      app_user_id: input.appUserId,
      session_id: input.sessionId,
      role: "tool",
      content: input.message,
      parts: [],
      token_estimate: 0,
      metadata: {
        source: "error_log",
        component: input.source,
        error: details,
        ...input.metadata,
      },
    });

    if (result.error) {
      console.error(`[Contextly:error_log] Failed to persist error log`, result.error.message);
    }
  } catch (logError) {
    console.error(`[Contextly:error_log] Failed to persist error log`, serializeError(logError));
  }
}

function serializeError(error: unknown) {
  if (!error) {
    return null;
  }

  if (error instanceof Error) {
    return {
      name: error.name,
      message: error.message,
    };
  }

  return {
    name: "UnknownError",
    message: String(error),
  };
}
