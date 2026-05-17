"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { runSessionExtraction } from "@/server/extraction/run-session-extraction";
import { getCurrentAppUser } from "@/server/contextly-test-user/get-current-app-user";
import { logAppError } from "@/server/logging/error-log";
import { getSupabaseAdmin } from "@/server/supabase/admin";

export async function runSessionExtractionAction(formData: FormData) {
  const sessionId = String(formData.get("sessionId") ?? "");

  if (!sessionId) {
    throw new Error("Session id is required.");
  }

  await runSessionExtraction(sessionId);
  revalidatePath(`/sessions/${sessionId}`);
  redirect(`/sessions/${sessionId}`);
}

export async function continueToDashboardAction(formData: FormData) {
  const sessionId = String(formData.get("sessionId") ?? "");

  if (!sessionId) {
    throw new Error("Session id is required.");
  }

  const appUser = await getCurrentAppUser();
  const supabase = getSupabaseAdmin();

  const result = await supabase
    .from("learning_sessions")
    .update({
      status: "extracting",
      last_activity_at: new Date().toISOString(),
    })
    .eq("id", sessionId)
    .eq("app_user_id", appUser.id);

  if (result.error) {
    await logAppError({
      appUserId: appUser.id,
      sessionId,
      source: "continue_to_dashboard",
      message: "Failed to move session into dashboard generation.",
      error: result.error,
    });
    throw new Error(`Failed to continue to dashboard: ${result.error.message}`);
  }

  revalidatePath(`/sessions/${sessionId}`);
  redirect(`/sessions/${sessionId}`);
}
