alter table public.learning_sessions
  add column if not exists context_token_estimate integer not null default 0;

alter table public.chat_messages
  add column if not exists token_estimate integer;

alter table public.source_documents
  add column if not exists file_name text,
  add column if not exists mime_type text,
  add column if not exists file_size_bytes bigint,
  add column if not exists storage_bucket text,
  add column if not exists modality text,
  add column if not exists processing_strategy text,
  add column if not exists token_estimate integer;

alter table public.source_documents
  drop constraint if exists source_documents_source_type_check;

alter table public.source_documents
  add constraint source_documents_source_type_check
  check (source_type in ('prompt', 'paste', 'text_file', 'markdown_file', 'pdf_file', 'image_file'));

alter table public.source_documents
  drop constraint if exists source_documents_modality_check;

alter table public.source_documents
  add constraint source_documents_modality_check
  check (modality is null or modality in ('text', 'markdown', 'pdf', 'image'));

alter table public.source_documents
  drop constraint if exists source_documents_processing_strategy_check;

alter table public.source_documents
  add constraint source_documents_processing_strategy_check
  check (processing_strategy is null or processing_strategy in ('text_direct', 'model_pdf', 'model_vision'));

alter table public.source_documents
  drop constraint if exists source_documents_file_size_check;

alter table public.source_documents
  add constraint source_documents_file_size_check
  check (file_size_bytes is null or file_size_bytes >= 0);

alter table public.source_documents
  drop constraint if exists source_documents_token_estimate_check;

alter table public.source_documents
  add constraint source_documents_token_estimate_check
  check (token_estimate is null or token_estimate >= 0);

alter table public.chat_messages
  drop constraint if exists chat_messages_token_estimate_check;

alter table public.chat_messages
  add constraint chat_messages_token_estimate_check
  check (token_estimate is null or token_estimate >= 0);

alter table public.learning_sessions
  drop constraint if exists learning_sessions_context_token_estimate_check;

alter table public.learning_sessions
  add constraint learning_sessions_context_token_estimate_check
  check (context_token_estimate >= 0);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'contextly-sources',
  'contextly-sources',
  false,
  25000000,
  array[
    'text/plain',
    'text/markdown',
    'application/pdf',
    'image/png',
    'image/jpeg',
    'image/webp'
  ]
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;
