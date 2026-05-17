import "server-only";

import type { User } from "@supabase/supabase-js";

import { createSupabaseServerClient } from "@/server/supabase/client";
import { getSupabaseAdmin } from "@/server/supabase/admin";

export type CurrentAppUser = {
  id: string;
  email: string;
  display_name: string;
  account_type: "internal_test" | "authenticated";
  auth_user_id: string | null;
};

export class AuthRequiredError extends Error {
  constructor() {
    super("Authentication required.");
    this.name = "AuthRequiredError";
  }
}

const APP_USER_SELECT = "id,email,display_name,account_type,auth_user_id";
const DEFAULT_TEST_EMAIL = "test@contextly.local";
const DEFAULT_TEST_DISPLAY_NAME = "Contextly Test User";

export async function getCurrentAuthUser() {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.getUser();

  if (error || !data.user) {
    return null;
  }

  return data.user;
}

export async function getCurrentAppUser(): Promise<CurrentAppUser> {
  const authUser = await getCurrentAuthUser();

  if (authUser) {
    return getOrCreateAppUserForAuthUser(authUser);
  }

  if (process.env.CONTEXTLY_ALLOW_TEST_USER_FALLBACK === "true") {
    return getOrCreateTestAppUser();
  }

  throw new AuthRequiredError();
}

export async function getOrCreateAppUserForAuthUser(authUser: User): Promise<CurrentAppUser> {
  const email = authUser.email?.toLowerCase();

  if (!email) {
    throw new Error("Supabase Auth user is missing an email address.");
  }

  const supabase = getSupabaseAdmin();
  const byAuthId = await supabase
    .from("app_users")
    .select(APP_USER_SELECT)
    .eq("auth_user_id", authUser.id)
    .maybeSingle();

  if (byAuthId.error) {
    throw new Error(`Failed to resolve authenticated app user: ${byAuthId.error.message}`);
  }

  if (byAuthId.data) {
    return byAuthId.data as CurrentAppUser;
  }

  const byEmail = await supabase
    .from("app_users")
    .select(`${APP_USER_SELECT},metadata`)
    .eq("email", email)
    .maybeSingle();

  if (byEmail.error) {
    throw new Error(`Failed to resolve app user by email: ${byEmail.error.message}`);
  }

  const metadata = getAuthUserMetadata(authUser);
  const displayName = getAuthUserDisplayName(authUser);

  if (byEmail.data) {
    if (byEmail.data.auth_user_id && byEmail.data.auth_user_id !== authUser.id) {
      throw new Error("A different Supabase Auth user is already linked to this app user email.");
    }

    const updated = await supabase
      .from("app_users")
      .update({
        account_type: "authenticated",
        auth_user_id: authUser.id,
        display_name: byEmail.data.display_name || displayName,
        metadata: {
          ...((byEmail.data.metadata as Record<string, unknown> | null) ?? {}),
          ...metadata,
          linked_at: new Date().toISOString(),
        },
      })
      .eq("id", byEmail.data.id)
      .select(APP_USER_SELECT)
      .single();

    if (updated.error || !updated.data) {
      throw new Error(`Failed to link authenticated app user: ${updated.error?.message ?? "No row returned"}`);
    }

    return updated.data as CurrentAppUser;
  }

  const created = await supabase
    .from("app_users")
    .insert({
      account_type: "authenticated",
      auth_user_id: authUser.id,
      display_name: displayName,
      email,
      metadata: {
        ...metadata,
        created_by: "supabase_auth",
      },
    })
    .select(APP_USER_SELECT)
    .single();

  if (created.error || !created.data) {
    throw new Error(`Failed to create authenticated app user: ${created.error?.message ?? "No row returned"}`);
  }

  return created.data as CurrentAppUser;
}

async function getOrCreateTestAppUser(): Promise<CurrentAppUser> {
  const email = process.env.CONTEXTLY_TEST_USER_EMAIL || DEFAULT_TEST_EMAIL;
  const displayName = process.env.CONTEXTLY_TEST_USER_DISPLAY_NAME || DEFAULT_TEST_DISPLAY_NAME;
  const supabase = getSupabaseAdmin();

  const existing = await supabase
    .from("app_users")
    .select(APP_USER_SELECT)
    .eq("email", email)
    .maybeSingle();

  if (existing.error) {
    throw new Error(`Failed to resolve Contextly test user: ${existing.error.message}`);
  }

  if (existing.data) {
    return existing.data as CurrentAppUser;
  }

  const created = await supabase
    .from("app_users")
    .insert({
      email,
      display_name: displayName,
      account_type: "internal_test",
      metadata: {
        purpose: "real development test account",
        created_by: "contextly_app",
      },
    })
    .select(APP_USER_SELECT)
    .single();

  if (created.error || !created.data) {
    throw new Error(`Failed to create Contextly test user: ${created.error?.message ?? "No row returned"}`);
  }

  return created.data as CurrentAppUser;
}

function getAuthUserDisplayName(authUser: User) {
  const metadata = authUser.user_metadata as Record<string, unknown>;
  const name = metadata.full_name || metadata.name || metadata.display_name;

  if (typeof name === "string" && name.trim()) {
    return name.trim();
  }

  return authUser.email?.split("@")[0] || "Contextly User";
}

function getAuthUserMetadata(authUser: User) {
  const metadata = authUser.user_metadata as Record<string, unknown>;

  return {
    auth_provider: "google",
    avatar_url: typeof metadata.avatar_url === "string" ? metadata.avatar_url : null,
    provider_id: authUser.app_metadata.provider,
  };
}
