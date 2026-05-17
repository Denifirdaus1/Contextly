import { runSessionExtraction } from "@/server/extraction/run-session-extraction";
import { getCurrentAppUser } from "@/server/contextly-test-user/get-current-app-user";
import { logAppError } from "@/server/logging/error-log";
import { getSupabaseAdmin } from "@/server/supabase/admin";

export const maxDuration = 300;

type RouteContext = {
  params: Promise<{
    sessionId: string;
  }>;
};

export async function POST(_req: Request, context: RouteContext) {
  const { sessionId } = await context.params;
  const appUser = await getCurrentAppUser();
  const supabase = getSupabaseAdmin();

  try {
    const sessionResult = await supabase
      .from("learning_sessions")
      .select("id,status")
      .eq("id", sessionId)
      .eq("app_user_id", appUser.id)
      .single();

    if (sessionResult.error || !sessionResult.data) {
      return Response.json({ error: "Session not found." }, { status: 404 });
    }

    if (sessionResult.data.status === "ready") {
      return Response.json({ status: "ready" });
    }

    const result = await runSessionExtraction(sessionId);

    return Response.json({ status: "ready", result });
  } catch (error) {
    await logAppError({
      appUserId: appUser.id,
      sessionId,
      source: "dashboard_generation_route",
      message: "Dashboard generation route failed.",
      error,
    });

    return Response.json(
      { error: error instanceof Error ? error.message : "Dashboard generation failed." },
      { status: 500 },
    );
  }
}
