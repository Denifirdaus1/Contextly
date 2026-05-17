# Implementation Plan - Approach A

# Contextly

## 0. Decision Summary

Build a single-user local/dev prototype with real Supabase persistence.

Product name:

```txt
Contextly
```

Supabase project:

```txt
Name: Contextly
Project ref: mmlermrdfmizywctwxuh
URL: https://mmlermrdfmizywctwxuh.supabase.co
Region: ap-south-1
Postgres: 17.6
```

Git remote:

```txt
origin: https://github.com/Denifirdaus1/Contextly.git
```

Stack:

- Next.js App Router
- TypeScript
- Tailwind CSS
- shadcn/ui
- Vercel AI SDK
- Supabase Postgres
- Supabase Storage
- pgvector
- Drizzle ORM / Drizzle Kit

Auth UI is intentionally deferred. Data ownership is not deferred.

The prototype must create and use a real internal test user record:

```txt
Contextly Test User
```

All progress, sessions, attempts, weakness records, review queue items, and generated learning material must be owned by this real test user. No dummy user, dummy workspace, fake in-memory persistence, or UI-only placeholder data is allowed.

The browser must not talk directly to Supabase with a service role key. All database writes go through Next.js server actions or route handlers.

## 1. Architecture Principle

The product is session-first.

Core method:

```txt
user context -> brainstorming -> extraction -> dashboard -> practice -> feedback -> review queue
```

The technical system should preserve that shape:

```txt
UI
  -> Next.js route handlers / server actions
    -> AI SDK orchestration
    -> Supabase Postgres + Storage + pgvector
```

No fixed curriculum. Every learning object belongs to a learning session and a real app user.

During the no-login phase:

```txt
request -> server resolves Contextly Test User -> scoped Supabase write/read
```

After auth is added:

```txt
request -> Supabase Auth user -> linked app user -> scoped Supabase write/read
```

This keeps the core product behavior real while postponing login UI.

## 2. Non-Negotiable Development Rules

1. No dummy data.
2. No hardcoded fake dashboard state.
3. No local-only progress storage for core entities.
4. No client-side service role access.
5. No global unowned sessions.
6. No auth UI until core features work end-to-end.
7. Tests must use real Supabase rows owned by the test user, unless the test is a pure unit test for isolated functions.
8. AI can be mocked only in pure unit tests; integration tests must write real extraction/job records.
9. Every table containing user content must include `app_user_id`.
10. Every session child table must include `session_id`.

## 3. Phase 1 - Project Setup

Goal: create a clean, scalable Next.js baseline.

Tasks:

1. Create Next.js app with TypeScript and App Router.
2. Add Tailwind CSS.
3. Add shadcn/ui.
4. Add linting and formatting baseline.
5. Add environment variable template.
6. Configure git remote `https://github.com/Denifirdaus1/Contextly.git`.
7. Add base folder structure:

```txt
src/app                         route tree
src/app/api                     route handlers
src/components                  shared presentation components
src/components/ui               shadcn/ui components
src/features                    product feature modules
src/features/session            session workspace
src/features/brainstorming      brainstorming flow
src/features/extraction         extraction UI/state
src/features/materials          vocabulary/grammar/source views
src/features/practice           review setup/player/results
src/features/weakness           weakness diagnosis
src/lib                         client-safe utilities
src/server                      server-only app services
src/server/contextly-test-user  no-login user resolver
src/server/supabase             Supabase server clients
src/db                          Drizzle schema and migrations
src/ai                          AI SDK orchestration
src/ai/tools                    AI tool definitions
src/ai/schemas                  Zod structured output schemas
tests                           unit/integration tests
e2e                             Playwright tests
```

Expected verification:

```txt
npm run dev
npm run lint
npm run typecheck
git remote -v
```

## 4. Phase 2 - Supabase + Drizzle Setup

Goal: connect the app to real Supabase safely.

Tasks:

1. Connect existing Supabase project `mmlermrdfmizywctwxuh`.
2. Enable Postgres extensions:

```sql
vector
pgcrypto
```

3. Add Drizzle config.
4. Add server-only Supabase and database clients.
5. Add `.env.local` keys:

```txt
DATABASE_URL
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY
OPENAI_API_KEY
CONTEXTLY_TEST_USER_EMAIL
CONTEXTLY_TEST_USER_DISPLAY_NAME
```

Rule:

`SUPABASE_SERVICE_ROLE_KEY` is server-only and never imported into client components.

Expected verification:

```txt
drizzle-kit generate
drizzle-kit migrate
test database connection from a Next.js route handler
```

## 5. Phase 3 - Database Schema v1

Goal: model the method before building UI.

Tables:

```txt
app_users
learning_sessions
chat_messages
source_documents
document_chunks
extraction_jobs
extracted_vocabulary
grammar_patterns
practice_items
practice_attempts
review_queue
weakness_items
```

Important columns:

```txt
app_user_id
session_id
source_id
chunk_id
language
topic
skill
difficulty
metadata jsonb
created_at
updated_at
```

Vector storage:

```txt
document_chunks.embedding vector(1536 or selected model dimension)
```

For no-login MVP, every server request resolves the same real row from `app_users`:

```txt
email: test@contextly.local
display_name: Contextly Test User
account_type: internal_test
```

This is real product data, not dummy data. It is the dedicated development account until auth is built.

Expected verification:

1. Migration applies cleanly.
2. Real test user exists in Supabase.
3. First real session can be created for the test user.
4. Dashboard query returns only rows owned by that test user and session.

## 6. Phase 4 - Test User Resolver

Goal: support real ownership before login exists.

Tasks:

1. Add `src/server/contextly-test-user/get-current-app-user.ts`.
2. Resolve or create the `Contextly Test User` on the server.
3. Keep the resolver server-only.
4. Make every server action and route handler call this resolver before DB writes.
5. Add a visible dev-only user badge in the app shell:

```txt
Contextly Test User
```

Expected verification:

1. User row is created once.
2. Repeated calls reuse the same user.
3. All created sessions reference that `app_user_id`.

## 7. Phase 5 - Home + Chat Entry

Goal: first usable screen.

Screens:

```txt
Home / Chat Entry
New Learning Session
Upload Context
Prompt AI
```

Tasks:

1. Build home screen.
2. Add text prompt input.
3. Add upload placeholder for text/markdown only.
4. Create session on first message.
5. Persist user and assistant chat messages.

Expected verification:

1. User can create a session.
2. Session row appears in Supabase.
3. Chat messages persist after refresh.
4. Rows are owned by `Contextly Test User`.

## 8. Phase 6 - Brainstorming Mode

Goal: turn raw user context into a clear learning focus.

UI:

```txt
AI chat
context preview
detected language
learning focus checklist
continue brainstorming
end brainstorming and continue extraction
```

AI SDK usage:

- streaming chat with `useChat`
- route handler `/api/chat`
- structured tool calls for session updates

Server tools:

```txt
update_learning_focus
save_context_note
start_extraction_job
```

Expected verification:

1. Streaming chat works.
2. Learning focus is saved.
3. User can trigger extraction.
4. Brainstorming state is persisted in Supabase, not only React state.

## 9. Phase 7 - Context Intake + Extraction Pipeline

Goal: produce structured learning material.

Pipeline:

```txt
intake
source inventory
chunking
metadata tagging
embedding
retrieval-ready storage
structured extraction
practice candidate generation
```

MVP input types:

```txt
plain text
manual paste
small uploaded text/markdown file
```

Defer:

```txt
PDF parsing
OCR
audio/video
advanced document layout extraction
```

Structured outputs:

```txt
vocabulary
grammar patterns
example sentences
practice items
review candidates
weakness hints
```

Expected verification:

1. Extraction job status moves from pending to processing to completed.
2. Chunks are stored.
3. Vocabulary and grammar records are created.
4. Practice items are generated.
5. All output records are owned by the same `app_user_id`.

## 10. Phase 8 - Session Dashboard

Goal: convert extraction output into the main workspace.

Dashboard cards:

```txt
Context Map
Extracted Vocabulary
Grammar Patterns
Practice Widgets
Review Queue
Weakness Diagnosis
Progress
Start Review Test
```

Tasks:

1. Build session workspace layout.
2. Add persistent AI sidepanel.
3. Add dashboard overview.
4. Add session-scoped navigation.
5. Add loading and empty states.

Expected verification:

1. Dashboard renders from Supabase data.
2. Empty extraction states are understandable.
3. No card depends on global curriculum.
4. No dashboard card uses placeholder arrays.

## 11. Phase 9 - Knowledge Folder, Vocabulary, Grammar

Goal: make extracted material inspectable.

Screens:

```txt
Knowledge Folder
Vocabulary List
Grammar Patterns
```

Tasks:

1. Show source inventory.
2. Show chunks with metadata.
3. Show extracted vocabulary with source references.
4. Show grammar patterns with examples.
5. Add regenerate/explain actions through AI sidepanel.

Expected verification:

1. User can trace each learning item back to source context.
2. AI explanations use relevant chunks, not the whole session blindly.

## 12. Phase 10 - Practice Player

Goal: build the first review loop.

MVP widgets:

```txt
flashcard
multiple choice
fill the blank
article picker
sentence builder
translation recall
error correction
mixed review test
```

Tasks:

1. Build review setup screen.
2. Select count, focus, difficulty, and widget type.
3. Render practice item player.
4. Store attempts.
5. Show immediate feedback.

Expected verification:

1. Attempts are saved.
2. Correct/wrong feedback works.
3. Test can be resumed or restarted.
4. Attempts are linked to `app_user_id`, `session_id`, and `practice_item_id`.

## 13. Phase 11 - Result Summary + Weakness Diagnosis

Goal: close the learning loop.

Tasks:

1. Calculate accuracy.
2. Detect repeated mistakes.
3. Update weakness items.
4. Update review queue.
5. Generate AI recommendation for next practice.
6. Reflect changes on dashboard.

Expected verification:

1. Wrong items appear in weakness diagnosis.
2. Due review count changes.
3. Dashboard updates after test completion.

## 14. Phase 12 - Testing Strategy

Testing layers:

```txt
unit tests
schema tests
API route tests
AI mock tests for pure unit boundaries only
component tests
Playwright end-to-end tests
manual Supabase verification
```

Test data rule:

```txt
No fake owner.
No fake session-only progress.
No local-only persistence for integration/e2e tests.
All integration/e2e test records must be written to Supabase under Contextly Test User.
```

Minimum test cases:

1. Create session.
2. Save chat message.
3. Run extraction and persist extraction job.
4. Render dashboard from real Supabase data.
5. Start review test.
6. Submit answer.
7. Update weakness and review queue.

E2E happy path:

```txt
home -> chat -> brainstorming -> extraction -> dashboard -> review setup -> practice -> result -> updated dashboard
```

## 15. Phase 13 - Local Dev Workflow

Commands expected after setup:

```txt
npm run dev
npm run lint
npm run typecheck
npm run test
npm run test:e2e
npm run db:generate
npm run db:migrate
npm run db:ensure-test-user
```

Important:

`db:ensure-test-user` must not create fake sample courses. It may only ensure the real test user exists.

## 16. Phase 14 - MVP Done Criteria

MVP is done when:

1. A user can create one learning session.
2. Context can be pasted and processed.
3. AI extracts vocabulary and grammar.
4. Dashboard displays session learning material.
5. User can run a review test.
6. Results update weaknesses and review queue.
7. Data persists in Supabase.
8. Basic tests pass.
9. All progress belongs to `Contextly Test User`.
10. Git remote is configured as `https://github.com/Denifirdaus1/Contextly.git`.

## 17. Deferred Until After Core Features

Do not build these first:

```txt
auth UI
multi-user teams
global curriculum
PDF/OCR pipeline
advanced speaking scoring
pronunciation analysis
marketplace materials
community sharing
global analytics
full mobile polish
```

Auth is added only after the core loop is stable:

```txt
session creation -> extraction -> dashboard -> practice -> weakness/review update
```

## 18. Recommended Build Order

Implementation order:

```txt
1. Setup app
2. Configure git remote
3. Setup Supabase + DB schema
4. Create real Contextly Test User resolver
5. Create real first session through the app
6. Build dashboard shell from real Supabase rows
7. Build chat/session creation
8. Build extraction pipeline with real persisted jobs
9. Add AI SDK structured output
10. Build material screens
11. Build practice player
12. Build weakness/review loop
13. Add e2e tests against real Supabase test account
14. Polish loading/empty/error states
```

Reason:

Build the dashboard from real Supabase rows before depending on AI. This keeps UI, schema, and product method stable while AI extraction is still being tuned, without introducing fake data.
