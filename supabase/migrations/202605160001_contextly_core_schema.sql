create extension if not exists vector with schema extensions;
create extension if not exists pgcrypto with schema extensions;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table public.app_users (
  id uuid primary key default extensions.gen_random_uuid(),
  email text not null unique,
  display_name text not null,
  account_type text not null default 'internal_test',
  auth_user_id uuid unique,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint app_users_account_type_check
    check (account_type in ('internal_test', 'authenticated'))
);

create table public.learning_sessions (
  id uuid primary key default extensions.gen_random_uuid(),
  app_user_id uuid not null references public.app_users(id) on delete cascade,
  title text not null default 'Untitled session',
  target_language text,
  native_language text,
  learning_focus text[] not null default '{}'::text[],
  status text not null default 'brainstorming',
  initial_prompt text,
  metadata jsonb not null default '{}'::jsonb,
  last_activity_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint learning_sessions_status_check
    check (status in ('brainstorming', 'extracting', 'ready', 'practicing', 'completed', 'archived'))
);

create table public.chat_messages (
  id uuid primary key default extensions.gen_random_uuid(),
  app_user_id uuid not null references public.app_users(id) on delete cascade,
  session_id uuid not null references public.learning_sessions(id) on delete cascade,
  role text not null,
  content text not null,
  parts jsonb not null default '[]'::jsonb,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  constraint chat_messages_role_check
    check (role in ('user', 'assistant', 'system', 'tool'))
);

create table public.source_documents (
  id uuid primary key default extensions.gen_random_uuid(),
  app_user_id uuid not null references public.app_users(id) on delete cascade,
  session_id uuid not null references public.learning_sessions(id) on delete cascade,
  source_type text not null,
  title text not null,
  content_text text,
  storage_path text,
  detected_language text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint source_documents_source_type_check
    check (source_type in ('prompt', 'paste', 'text_file', 'markdown_file'))
);

create table public.document_chunks (
  id uuid primary key default extensions.gen_random_uuid(),
  app_user_id uuid not null references public.app_users(id) on delete cascade,
  session_id uuid not null references public.learning_sessions(id) on delete cascade,
  source_id uuid not null references public.source_documents(id) on delete cascade,
  chunk_index integer not null,
  content text not null,
  token_count integer,
  topic text,
  skill text,
  language text,
  difficulty text,
  grammar_focus text[] not null default '{}'::text[],
  vocabulary_focus text[] not null default '{}'::text[],
  question_potential integer,
  metadata jsonb not null default '{}'::jsonb,
  embedding extensions.vector(1536),
  created_at timestamptz not null default now(),
  constraint document_chunks_unique_chunk unique (source_id, chunk_index),
  constraint document_chunks_question_potential_check
    check (question_potential is null or (question_potential >= 0 and question_potential <= 100))
);

create table public.extraction_jobs (
  id uuid primary key default extensions.gen_random_uuid(),
  app_user_id uuid not null references public.app_users(id) on delete cascade,
  session_id uuid not null references public.learning_sessions(id) on delete cascade,
  job_type text not null default 'session_extraction',
  status text not null default 'pending',
  input_snapshot jsonb not null default '{}'::jsonb,
  error_message text,
  started_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint extraction_jobs_status_check
    check (status in ('pending', 'processing', 'completed', 'failed'))
);

create table public.extracted_vocabulary (
  id uuid primary key default extensions.gen_random_uuid(),
  app_user_id uuid not null references public.app_users(id) on delete cascade,
  session_id uuid not null references public.learning_sessions(id) on delete cascade,
  source_id uuid references public.source_documents(id) on delete set null,
  chunk_id uuid references public.document_chunks(id) on delete set null,
  term text not null,
  translation text,
  part_of_speech text,
  article text,
  plural_form text,
  example_sentence text,
  difficulty text,
  confidence numeric(4, 3),
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint extracted_vocabulary_confidence_check
    check (confidence is null or (confidence >= 0 and confidence <= 1))
);

create table public.grammar_patterns (
  id uuid primary key default extensions.gen_random_uuid(),
  app_user_id uuid not null references public.app_users(id) on delete cascade,
  session_id uuid not null references public.learning_sessions(id) on delete cascade,
  source_id uuid references public.source_documents(id) on delete set null,
  chunk_id uuid references public.document_chunks(id) on delete set null,
  title text not null,
  explanation text,
  pattern text,
  examples jsonb not null default '[]'::jsonb,
  difficulty text,
  confidence numeric(4, 3),
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint grammar_patterns_confidence_check
    check (confidence is null or (confidence >= 0 and confidence <= 1))
);

create table public.practice_items (
  id uuid primary key default extensions.gen_random_uuid(),
  app_user_id uuid not null references public.app_users(id) on delete cascade,
  session_id uuid not null references public.learning_sessions(id) on delete cascade,
  source_id uuid references public.source_documents(id) on delete set null,
  chunk_id uuid references public.document_chunks(id) on delete set null,
  vocabulary_id uuid references public.extracted_vocabulary(id) on delete set null,
  grammar_pattern_id uuid references public.grammar_patterns(id) on delete set null,
  widget_type text not null,
  prompt text not null,
  answer jsonb not null,
  choices jsonb not null default '[]'::jsonb,
  explanation text,
  difficulty text,
  skill text,
  status text not null default 'active',
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint practice_items_widget_type_check
    check (widget_type in ('flashcard', 'multiple_choice', 'fill_blank', 'article_picker', 'sentence_builder', 'translation_recall', 'error_correction', 'mixed_review')),
  constraint practice_items_status_check
    check (status in ('active', 'archived'))
);

create table public.practice_attempts (
  id uuid primary key default extensions.gen_random_uuid(),
  app_user_id uuid not null references public.app_users(id) on delete cascade,
  session_id uuid not null references public.learning_sessions(id) on delete cascade,
  practice_item_id uuid not null references public.practice_items(id) on delete cascade,
  answer jsonb not null,
  is_correct boolean not null,
  score numeric(5, 2),
  feedback text,
  time_spent_seconds integer,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  constraint practice_attempts_score_check
    check (score is null or (score >= 0 and score <= 100)),
  constraint practice_attempts_time_check
    check (time_spent_seconds is null or time_spent_seconds >= 0)
);

create table public.review_queue (
  id uuid primary key default extensions.gen_random_uuid(),
  app_user_id uuid not null references public.app_users(id) on delete cascade,
  session_id uuid not null references public.learning_sessions(id) on delete cascade,
  practice_item_id uuid not null references public.practice_items(id) on delete cascade,
  due_at timestamptz not null default now(),
  priority integer not null default 50,
  interval_days integer not null default 1,
  ease_factor numeric(4, 2) not null default 2.50,
  review_count integer not null default 0,
  last_attempt_id uuid references public.practice_attempts(id) on delete set null,
  status text not null default 'due',
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint review_queue_unique_item unique (app_user_id, practice_item_id),
  constraint review_queue_priority_check
    check (priority >= 0 and priority <= 100),
  constraint review_queue_status_check
    check (status in ('due', 'scheduled', 'mastered', 'paused'))
);

create table public.weakness_items (
  id uuid primary key default extensions.gen_random_uuid(),
  app_user_id uuid not null references public.app_users(id) on delete cascade,
  session_id uuid not null references public.learning_sessions(id) on delete cascade,
  weakness_type text not null,
  label text not null,
  severity integer not null default 1,
  evidence jsonb not null default '[]'::jsonb,
  recommendation text,
  status text not null default 'active',
  first_seen_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint weakness_items_severity_check
    check (severity >= 1 and severity <= 5),
  constraint weakness_items_status_check
    check (status in ('active', 'improving', 'resolved', 'ignored')),
  constraint weakness_items_unique_label unique (app_user_id, session_id, weakness_type, label)
);

create trigger set_app_users_updated_at
before update on public.app_users
for each row execute function public.set_updated_at();

create trigger set_learning_sessions_updated_at
before update on public.learning_sessions
for each row execute function public.set_updated_at();

create trigger set_source_documents_updated_at
before update on public.source_documents
for each row execute function public.set_updated_at();

create trigger set_extraction_jobs_updated_at
before update on public.extraction_jobs
for each row execute function public.set_updated_at();

create trigger set_extracted_vocabulary_updated_at
before update on public.extracted_vocabulary
for each row execute function public.set_updated_at();

create trigger set_grammar_patterns_updated_at
before update on public.grammar_patterns
for each row execute function public.set_updated_at();

create trigger set_practice_items_updated_at
before update on public.practice_items
for each row execute function public.set_updated_at();

create trigger set_review_queue_updated_at
before update on public.review_queue
for each row execute function public.set_updated_at();

create trigger set_weakness_items_updated_at
before update on public.weakness_items
for each row execute function public.set_updated_at();

alter table public.app_users enable row level security;
alter table public.learning_sessions enable row level security;
alter table public.chat_messages enable row level security;
alter table public.source_documents enable row level security;
alter table public.document_chunks enable row level security;
alter table public.extraction_jobs enable row level security;
alter table public.extracted_vocabulary enable row level security;
alter table public.grammar_patterns enable row level security;
alter table public.practice_items enable row level security;
alter table public.practice_attempts enable row level security;
alter table public.review_queue enable row level security;
alter table public.weakness_items enable row level security;

create index app_users_auth_user_id_idx on public.app_users(auth_user_id);
create index learning_sessions_user_activity_idx on public.learning_sessions(app_user_id, last_activity_at desc);
create index chat_messages_session_created_idx on public.chat_messages(session_id, created_at asc);
create index source_documents_session_idx on public.source_documents(session_id, created_at desc);
create index document_chunks_session_idx on public.document_chunks(session_id, source_id, chunk_index);
create index document_chunks_metadata_idx on public.document_chunks using gin(metadata);
create index document_chunks_embedding_hnsw_idx on public.document_chunks using hnsw (embedding extensions.vector_cosine_ops);
create index extraction_jobs_session_status_idx on public.extraction_jobs(session_id, status, created_at desc);
create index extracted_vocabulary_session_term_idx on public.extracted_vocabulary(session_id, lower(term));
create index grammar_patterns_session_title_idx on public.grammar_patterns(session_id, lower(title));
create index practice_items_session_widget_idx on public.practice_items(session_id, widget_type, status);
create index practice_attempts_item_created_idx on public.practice_attempts(practice_item_id, created_at desc);
create index review_queue_due_idx on public.review_queue(app_user_id, status, due_at asc);
create index weakness_items_session_severity_idx on public.weakness_items(session_id, status, severity desc);

create or replace function public.match_document_chunks(
  query_embedding extensions.vector(1536),
  match_threshold float default 0.5,
  match_count int default 10,
  target_app_user_id uuid default null,
  target_session_id uuid default null
)
returns table (
  id uuid,
  session_id uuid,
  source_id uuid,
  content text,
  topic text,
  skill text,
  language text,
  difficulty text,
  metadata jsonb,
  similarity float
)
language sql
stable
as $$
  select
    dc.id,
    dc.session_id,
    dc.source_id,
    dc.content,
    dc.topic,
    dc.skill,
    dc.language,
    dc.difficulty,
    dc.metadata,
    1 - (dc.embedding <=> query_embedding) as similarity
  from public.document_chunks dc
  where dc.embedding is not null
    and (target_app_user_id is null or dc.app_user_id = target_app_user_id)
    and (target_session_id is null or dc.session_id = target_session_id)
    and 1 - (dc.embedding <=> query_embedding) >= match_threshold
  order by dc.embedding <=> query_embedding asc
  limit least(match_count, 50);
$$;
