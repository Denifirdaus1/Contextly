import { NextResponse } from "next/server";

import { hasSupabaseAdminEnv } from "@/server/supabase/admin";

export async function GET() {
  return NextResponse.json({
    app: "Contextly",
    supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL ?? null,
    hasSupabaseServiceRole: hasSupabaseAdminEnv(),
    hasOpenAiKey: Boolean(process.env.OPENAI_API_KEY),
    testUserEmail: process.env.CONTEXTLY_TEST_USER_EMAIL ?? "test@contextly.local",
  });
}
