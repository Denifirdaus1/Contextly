import { NextResponse } from "next/server";

import { getOrCreateAppUserForAuthUser } from "@/server/auth/current-app-user";
import { DEFAULT_AUTH_NEXT_PATH, getRequestOrigin, normalizeNextPath } from "@/server/auth/redirects";
import { createSupabaseServerClient } from "@/server/supabase/client";

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");
  const nextPath = normalizeNextPath(requestUrl.searchParams.get("next"), DEFAULT_AUTH_NEXT_PATH);

  if (code) {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        await getOrCreateAppUserForAuthUser(user);
        return NextResponse.redirect(new URL(nextPath, getRequestOrigin(request)));
      }
    }
  }

  return NextResponse.redirect(new URL("/auth/auth-code-error", getRequestOrigin(request)));
}
