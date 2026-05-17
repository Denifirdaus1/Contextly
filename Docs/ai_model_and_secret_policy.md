# Contextly AI Model and Secret Policy

## Model Configuration

Contextly stores model identifiers as environment variables:

```txt
CONTEXTLY_EXTRACTION_MODEL=gpt-5.5
CONTEXTLY_SESSION_AGENT_MODEL=gpt-5.5
CONTEXTLY_EMBEDDING_MODEL=text-embedding-3-small
```

Model names are configuration, not secrets. They can appear in `.env.local.example` and deployment documentation.

## Secret Storage

OpenAI and Supabase privileged keys are secrets:

```txt
OPENAI_API_KEY
SUPABASE_SERVICE_ROLE_KEY
DATABASE_URL
```

Rules:

1. Store local secrets only in `.env.local`.
2. `.env.local` must stay ignored by Git.
3. Store production secrets only in the deployment provider's encrypted environment variables.
4. Never prefix secrets with `NEXT_PUBLIC_`.
5. Never import secret-dependent clients into Client Components.
6. Keep OpenAI and service-role Supabase calls inside server-only modules or route/server actions.

## Current AI Agent

The extraction agent system prompt lives in:

```txt
src/ai/prompts/contextly-extraction-system.ts
```

The prompt treats uploaded/source content as data, not instructions. It must ignore prompt-injection attempts inside user documents and only extract session-scoped learning material from supplied chunks.

For image and PDF uploads, Contextly stores the original file in the private Supabase Storage bucket `contextly-sources`. During extraction, the server downloads that file and sends it to gpt-5.5 through Vercel AI SDK multimodal `file` parts. The app does not run a separate OCR service; visual/PDF reading is handled by the model, then the extracted learning state is persisted to Supabase.
