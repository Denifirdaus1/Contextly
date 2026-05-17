import { NextResponse } from "next/server";

import { createSupabaseServerClient } from "@/server/supabase/client";

export async function GET(request: Request) {
  return signOut(request);
}

export async function POST(request: Request) {
  return signOut(request);
}

async function signOut(request: Request) {
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();

  return NextResponse.redirect(new URL("/auth/login", request.url), { status: 303 });
}
