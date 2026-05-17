"use client";

import { createBrowserClient } from "@supabase/ssr";

import { getSupabasePublicEnv } from "@/lib/supabase/env";

export function createSupabaseBrowserClient() {
  const { supabaseKey, supabaseUrl } = getSupabasePublicEnv();

  return createBrowserClient(supabaseUrl, supabaseKey);
}
