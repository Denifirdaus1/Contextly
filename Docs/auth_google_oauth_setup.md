# Google OAuth Auth Setup

## Status

App-side Google OAuth is implemented with Supabase SSR PKCE flow.

## App Routes

```txt
/auth/login
/auth/sign-in/google
/auth/callback
/auth/sign-out
/auth/auth-code-error
/onboarding
```

## Supabase Project

```txt
Project ref: mmlermrdfmizywctwxuh
Project URL: https://mmlermrdfmizywctwxuh.supabase.co
```

## Required Supabase Dashboard Setup

1. Open Supabase Dashboard -> Authentication -> Providers -> Google.
2. Enable Google.
3. Add the Google OAuth Client ID and Client Secret.
4. Add site URL and redirect allow-list entries:

```txt
http://localhost:3000
http://localhost:3000/auth/callback
http://localhost:3000/onboarding
https://<production-domain>
https://<production-domain>/auth/callback
https://<production-domain>/onboarding
```

## Required Google Cloud Setup

1. Create a Web application OAuth client in Google Auth Platform.
2. Authorized JavaScript origins:

```txt
http://localhost:3000
https://<production-domain>
```

3. Authorized redirect URIs:

```txt
https://mmlermrdfmizywctwxuh.supabase.co/auth/v1/callback
```

For local Supabase, use:

```txt
http://localhost:3000/auth/v1/callback
```

## Environment

Use `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` for new Supabase SSR setup. The app still accepts `NEXT_PUBLIC_SUPABASE_ANON_KEY` for compatibility.

Set `CONTEXTLY_ALLOW_TEST_USER_FALLBACK=true` only when intentionally bypassing Google login for local test-user flows.
