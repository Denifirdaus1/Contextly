import { NextResponse } from "next/server";

import { buildAuthCallbackUrl, DEFAULT_AUTH_NEXT_PATH, normalizeNextPath } from "@/server/auth/redirects";
import { createSupabaseServerClient } from "@/server/supabase/client";

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const nextPath = normalizeNextPath(requestUrl.searchParams.get("next"), DEFAULT_AUTH_NEXT_PATH);
  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      queryParams: {
        access_type: "offline",
        prompt: "select_account",
      },
      redirectTo: buildAuthCallbackUrl(request, nextPath),
    },
  });

  if (error || !data.url) {
    return NextResponse.redirect(new URL("/auth/auth-code-error", request.url));
  }

  return NextResponse.redirect(data.url);
}
