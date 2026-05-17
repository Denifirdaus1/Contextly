import { config } from "dotenv";
import { createClient } from "@supabase/supabase-js";

config({ path: ".env.local" });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const email = process.env.CONTEXTLY_TEST_USER_EMAIL || "test@contextly.local";
const displayName = process.env.CONTEXTLY_TEST_USER_DISPLAY_NAME || "Contextly Test User";

async function main() {
  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error("NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required.");
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });

  const { data, error } = await supabase
    .from("app_users")
    .upsert(
      {
        email,
        display_name: displayName,
        account_type: "internal_test",
        metadata: {
          purpose: "real development test account",
          created_by: "db:ensure-test-user",
        },
      },
      { onConflict: "email" },
    )
    .select("id,email,display_name,account_type")
    .single();

  if (error || !data) {
    throw new Error(`Failed to ensure Contextly test user: ${error?.message ?? "No row returned"}`);
  }

  console.log(`Contextly test user ready: ${data.email} (${data.id})`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
