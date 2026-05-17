# Contextly Project Timeline Tracker

## Status Legend

```txt
not_started
in_progress
blocked
done
```

## Current Project Decisions

```txt
Product: Contextly
Mode: single-user local/dev prototype
Auth UI: Google OAuth in progress
Data ownership: Supabase Auth user linked to app_users
Supabase project ref: mmlermrdfmizywctwxuh
Supabase URL: https://mmlermrdfmizywctwxuh.supabase.co
Git origin: https://github.com/Denifirdaus1/Contextly.git
Dummy data: forbidden
Core feature priority: session -> extraction -> dashboard -> practice -> weakness/review
```

## Timeline

| Phase | Status | Goal | Verification |
| --- | --- | --- | --- |
| 0. Planning and constraints | done | Lock stack, no-dummy rule, real test user rule | Plan files updated |
| 1. Project setup | done | Next.js, TypeScript, Tailwind, shadcn/ui, git remote | `npm run build`, `npm run lint`, `git remote -v` |
| 2. Supabase foundation | done | Connect real Supabase, extensions, Drizzle, server clients | Migration applied through Supabase MCP |
| 3. Real test user | done | Create/reuse Contextly Test User in app DB | User row exists in Supabase |
| 4. Session creation | done | Home/chat creates real learning session with up to 10 text/markdown/pdf/image uploads, preview, and drag/drop | Session, chat, source rows, and Storage objects persist |
| 5. Brainstorming mode | in_progress | Streaming AI chat, tool use, memory, and saved learning focus | Messages persist after refresh |
| 6. Extraction pipeline | in_progress | Multimodal intake, chunks, metadata, embeddings, structured outputs | gpt-5.5 receives text chunks plus original PDF/image files through AI SDK |
| 7. Dashboard workspace | in_progress | Session dashboard from Supabase rows, including source state and error logs | No placeholder dashboard data |
| 8. Materials screens | not_started | Knowledge folder, vocabulary, grammar | Items trace back to source chunks |
| 9. Practice player | not_started | Review setup, question player, feedback | Attempts persist to Supabase |
| 10. Weakness/review loop | not_started | Results update weakness and review queue | Dashboard changes after test |
| 11. Testing | not_started | Unit, integration, E2E, Supabase verification | Test suite passes |
| 12. Auth phase | in_progress | Add Google OAuth login and link Supabase Auth users to `app_users` | Login callback creates/links authenticated app user |

## Active Risks

| Risk | Status | Mitigation |
| --- | --- | --- |
| Service role leaking to client | open | Keep all Supabase admin usage in `src/server/**` and route handlers only |
| Fake data creeping into UI | open | Add no-placeholder rule to PR/checklist and tests |
| AI output shape instability | open | Use Zod schemas and persisted extraction job states |
| Auth integration can collide with session work | controlled | Agent 2 owns auth routes, Supabase SSR clients, onboarding, and `app_users` auth linking |
| Scope creep before core loop | open | Keep image/PDF support inside gpt-5.5 multimodal extraction; defer speaking/global analytics until MVP core passes |
| Local service role missing | resolved | `.env.local` now has `SUPABASE_SERVICE_ROLE_KEY`; health endpoint confirms server can see it |
| OpenAI API key missing | blocking | If `OPENAI_API_KEY` is absent, initial analysis records a failed real job instead of showing dummy output |

## Next Execution Batch

When implementation starts, execute in this order:

1. Submit the home composer with real learning context or `.txt/.md/.pdf/.png/.jpg/.webp` upload.
2. Verify the source file exists in private Supabase Storage bucket `contextly-sources`.
3. Let initial analysis run automatically, or rerun `Analyze context` from the session workspace.
4. Verify chunks, vocabulary, grammar, practice items, review queue, weakness rows, chat memory, and token estimates in Supabase.
5. Finish practice player feedback/attempt persistence.
