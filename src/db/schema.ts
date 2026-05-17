import { sql } from "drizzle-orm";
import {
  bigint,
  boolean,
  check,
  customType,
  index,
  integer,
  jsonb,
  numeric,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

const timestamps = {
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
};

const metadata = jsonb("metadata").$type<Record<string, unknown>>().notNull().default({});

const vector = customType<{
  data: number[] | null;
  driverData: string | null;
  config: { dimensions: number };
}>({
  dataType(config) {
    return `vector(${config?.dimensions ?? 1536})`;
  },
});

export const appUsers = pgTable(
  "app_users",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    email: text("email").notNull().unique(),
    displayName: text("display_name").notNull(),
    accountType: text("account_type").notNull().default("internal_test"),
    authUserId: uuid("auth_user_id").unique(),
    metadata,
    ...timestamps,
  },
  (table) => [
    index("app_users_auth_user_id_idx").on(table.authUserId),
    check("app_users_account_type_check", sql`${table.accountType} in ('internal_test', 'authenticated')`),
  ],
);

export const learningSessions = pgTable(
  "learning_sessions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    appUserId: uuid("app_user_id")
      .notNull()
      .references(() => appUsers.id, { onDelete: "cascade" }),
    title: text("title").notNull().default("Untitled session"),
    targetLanguage: text("target_language"),
    nativeLanguage: text("native_language"),
    learningFocus: text("learning_focus").array().notNull().default(sql`'{}'::text[]`),
    status: text("status").notNull().default("brainstorming"),
    initialPrompt: text("initial_prompt"),
    metadata,
    contextTokenEstimate: integer("context_token_estimate").notNull().default(0),
    lastActivityAt: timestamp("last_activity_at", { withTimezone: true }).notNull().defaultNow(),
    ...timestamps,
  },
  (table) => [
    index("learning_sessions_user_activity_idx").on(table.appUserId, table.lastActivityAt),
    check(
      "learning_sessions_status_check",
      sql`${table.status} in ('brainstorming', 'extracting', 'ready', 'practicing', 'completed', 'archived')`,
    ),
  ],
);

export const chatMessages = pgTable(
  "chat_messages",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    appUserId: uuid("app_user_id")
      .notNull()
      .references(() => appUsers.id, { onDelete: "cascade" }),
    sessionId: uuid("session_id")
      .notNull()
      .references(() => learningSessions.id, { onDelete: "cascade" }),
    role: text("role").notNull(),
    content: text("content").notNull(),
    parts: jsonb("parts").$type<unknown[]>().notNull().default([]),
    metadata,
    tokenEstimate: integer("token_estimate"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("chat_messages_session_created_idx").on(table.sessionId, table.createdAt),
    check("chat_messages_role_check", sql`${table.role} in ('user', 'assistant', 'system', 'tool')`),
  ],
);

export const sourceDocuments = pgTable(
  "source_documents",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    appUserId: uuid("app_user_id")
      .notNull()
      .references(() => appUsers.id, { onDelete: "cascade" }),
    sessionId: uuid("session_id")
      .notNull()
      .references(() => learningSessions.id, { onDelete: "cascade" }),
    sourceType: text("source_type").notNull(),
    title: text("title").notNull(),
    contentText: text("content_text"),
    storagePath: text("storage_path"),
    fileName: text("file_name"),
    mimeType: text("mime_type"),
    fileSizeBytes: bigint("file_size_bytes", { mode: "number" }),
    storageBucket: text("storage_bucket"),
    modality: text("modality"),
    processingStrategy: text("processing_strategy"),
    tokenEstimate: integer("token_estimate"),
    detectedLanguage: text("detected_language"),
    metadata,
    ...timestamps,
  },
  (table) => [
    index("source_documents_session_idx").on(table.sessionId, table.createdAt),
    check(
      "source_documents_source_type_check",
      sql`${table.sourceType} in ('prompt', 'paste', 'text_file', 'markdown_file', 'pdf_file', 'image_file')`,
    ),
    check("source_documents_modality_check", sql`${table.modality} is null or ${table.modality} in ('text', 'markdown', 'pdf', 'image')`),
    check(
      "source_documents_processing_strategy_check",
      sql`${table.processingStrategy} is null or ${table.processingStrategy} in ('text_direct', 'model_pdf', 'model_vision')`,
    ),
  ],
);

export const documentChunks = pgTable(
  "document_chunks",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    appUserId: uuid("app_user_id")
      .notNull()
      .references(() => appUsers.id, { onDelete: "cascade" }),
    sessionId: uuid("session_id")
      .notNull()
      .references(() => learningSessions.id, { onDelete: "cascade" }),
    sourceId: uuid("source_id")
      .notNull()
      .references(() => sourceDocuments.id, { onDelete: "cascade" }),
    chunkIndex: integer("chunk_index").notNull(),
    content: text("content").notNull(),
    tokenCount: integer("token_count"),
    topic: text("topic"),
    skill: text("skill"),
    language: text("language"),
    difficulty: text("difficulty"),
    grammarFocus: text("grammar_focus").array().notNull().default(sql`'{}'::text[]`),
    vocabularyFocus: text("vocabulary_focus").array().notNull().default(sql`'{}'::text[]`),
    questionPotential: integer("question_potential"),
    metadata,
    embedding: vector("embedding", { dimensions: 1536 }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("document_chunks_unique_chunk").on(table.sourceId, table.chunkIndex),
    index("document_chunks_session_idx").on(table.sessionId, table.sourceId, table.chunkIndex),
    check(
      "document_chunks_question_potential_check",
      sql`${table.questionPotential} is null or (${table.questionPotential} >= 0 and ${table.questionPotential} <= 100)`,
    ),
  ],
);

export const extractionJobs = pgTable(
  "extraction_jobs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    appUserId: uuid("app_user_id")
      .notNull()
      .references(() => appUsers.id, { onDelete: "cascade" }),
    sessionId: uuid("session_id")
      .notNull()
      .references(() => learningSessions.id, { onDelete: "cascade" }),
    jobType: text("job_type").notNull().default("session_extraction"),
    status: text("status").notNull().default("pending"),
    inputSnapshot: jsonb("input_snapshot").$type<Record<string, unknown>>().notNull().default({}),
    errorMessage: text("error_message"),
    startedAt: timestamp("started_at", { withTimezone: true }),
    completedAt: timestamp("completed_at", { withTimezone: true }),
    ...timestamps,
  },
  (table) => [
    index("extraction_jobs_session_status_idx").on(table.sessionId, table.status, table.createdAt),
    check("extraction_jobs_status_check", sql`${table.status} in ('pending', 'processing', 'completed', 'failed')`),
  ],
);

export const extractedVocabulary = pgTable(
  "extracted_vocabulary",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    appUserId: uuid("app_user_id")
      .notNull()
      .references(() => appUsers.id, { onDelete: "cascade" }),
    sessionId: uuid("session_id")
      .notNull()
      .references(() => learningSessions.id, { onDelete: "cascade" }),
    sourceId: uuid("source_id").references(() => sourceDocuments.id, { onDelete: "set null" }),
    chunkId: uuid("chunk_id").references(() => documentChunks.id, { onDelete: "set null" }),
    term: text("term").notNull(),
    translation: text("translation"),
    partOfSpeech: text("part_of_speech"),
    article: text("article"),
    pluralForm: text("plural_form"),
    exampleSentence: text("example_sentence"),
    difficulty: text("difficulty"),
    confidence: numeric("confidence", { precision: 4, scale: 3 }),
    metadata,
    ...timestamps,
  },
  (table) => [
    index("extracted_vocabulary_session_term_idx").on(table.sessionId, table.term),
    check("extracted_vocabulary_confidence_check", sql`${table.confidence} is null or (${table.confidence} >= 0 and ${table.confidence} <= 1)`),
  ],
);

export const grammarPatterns = pgTable(
  "grammar_patterns",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    appUserId: uuid("app_user_id")
      .notNull()
      .references(() => appUsers.id, { onDelete: "cascade" }),
    sessionId: uuid("session_id")
      .notNull()
      .references(() => learningSessions.id, { onDelete: "cascade" }),
    sourceId: uuid("source_id").references(() => sourceDocuments.id, { onDelete: "set null" }),
    chunkId: uuid("chunk_id").references(() => documentChunks.id, { onDelete: "set null" }),
    title: text("title").notNull(),
    explanation: text("explanation"),
    pattern: text("pattern"),
    examples: jsonb("examples").$type<unknown[]>().notNull().default([]),
    difficulty: text("difficulty"),
    confidence: numeric("confidence", { precision: 4, scale: 3 }),
    metadata,
    ...timestamps,
  },
  (table) => [
    index("grammar_patterns_session_title_idx").on(table.sessionId, table.title),
    check("grammar_patterns_confidence_check", sql`${table.confidence} is null or (${table.confidence} >= 0 and ${table.confidence} <= 1)`),
  ],
);

export const practiceItems = pgTable(
  "practice_items",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    appUserId: uuid("app_user_id")
      .notNull()
      .references(() => appUsers.id, { onDelete: "cascade" }),
    sessionId: uuid("session_id")
      .notNull()
      .references(() => learningSessions.id, { onDelete: "cascade" }),
    sourceId: uuid("source_id").references(() => sourceDocuments.id, { onDelete: "set null" }),
    chunkId: uuid("chunk_id").references(() => documentChunks.id, { onDelete: "set null" }),
    vocabularyId: uuid("vocabulary_id").references(() => extractedVocabulary.id, { onDelete: "set null" }),
    grammarPatternId: uuid("grammar_pattern_id").references(() => grammarPatterns.id, { onDelete: "set null" }),
    widgetType: text("widget_type").notNull(),
    prompt: text("prompt").notNull(),
    answer: jsonb("answer").$type<Record<string, unknown>>().notNull(),
    choices: jsonb("choices").$type<unknown[]>().notNull().default([]),
    explanation: text("explanation"),
    difficulty: text("difficulty"),
    skill: text("skill"),
    status: text("status").notNull().default("active"),
    metadata,
    ...timestamps,
  },
  (table) => [
    index("practice_items_session_widget_idx").on(table.sessionId, table.widgetType, table.status),
    check(
      "practice_items_widget_type_check",
      sql`${table.widgetType} in ('flashcard', 'multiple_choice', 'fill_blank', 'article_picker', 'sentence_builder', 'translation_recall', 'error_correction', 'mixed_review')`,
    ),
    check("practice_items_status_check", sql`${table.status} in ('active', 'archived')`),
  ],
);

export const practiceAttempts = pgTable(
  "practice_attempts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    appUserId: uuid("app_user_id")
      .notNull()
      .references(() => appUsers.id, { onDelete: "cascade" }),
    sessionId: uuid("session_id")
      .notNull()
      .references(() => learningSessions.id, { onDelete: "cascade" }),
    practiceItemId: uuid("practice_item_id")
      .notNull()
      .references(() => practiceItems.id, { onDelete: "cascade" }),
    answer: jsonb("answer").$type<Record<string, unknown>>().notNull(),
    isCorrect: boolean("is_correct").notNull(),
    score: numeric("score", { precision: 5, scale: 2 }),
    feedback: text("feedback"),
    timeSpentSeconds: integer("time_spent_seconds"),
    metadata,
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("practice_attempts_item_created_idx").on(table.practiceItemId, table.createdAt),
    check("practice_attempts_score_check", sql`${table.score} is null or (${table.score} >= 0 and ${table.score} <= 100)`),
    check("practice_attempts_time_check", sql`${table.timeSpentSeconds} is null or ${table.timeSpentSeconds} >= 0`),
  ],
);

export const reviewQueue = pgTable(
  "review_queue",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    appUserId: uuid("app_user_id")
      .notNull()
      .references(() => appUsers.id, { onDelete: "cascade" }),
    sessionId: uuid("session_id")
      .notNull()
      .references(() => learningSessions.id, { onDelete: "cascade" }),
    practiceItemId: uuid("practice_item_id")
      .notNull()
      .references(() => practiceItems.id, { onDelete: "cascade" }),
    dueAt: timestamp("due_at", { withTimezone: true }).notNull().defaultNow(),
    priority: integer("priority").notNull().default(50),
    intervalDays: integer("interval_days").notNull().default(1),
    easeFactor: numeric("ease_factor", { precision: 4, scale: 2 }).notNull().default("2.50"),
    reviewCount: integer("review_count").notNull().default(0),
    lastAttemptId: uuid("last_attempt_id").references(() => practiceAttempts.id, { onDelete: "set null" }),
    status: text("status").notNull().default("due"),
    metadata,
    ...timestamps,
  },
  (table) => [
    uniqueIndex("review_queue_unique_item").on(table.appUserId, table.practiceItemId),
    index("review_queue_due_idx").on(table.appUserId, table.status, table.dueAt),
    check("review_queue_priority_check", sql`${table.priority} >= 0 and ${table.priority} <= 100`),
    check("review_queue_status_check", sql`${table.status} in ('due', 'scheduled', 'mastered', 'paused')`),
  ],
);

export const weaknessItems = pgTable(
  "weakness_items",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    appUserId: uuid("app_user_id")
      .notNull()
      .references(() => appUsers.id, { onDelete: "cascade" }),
    sessionId: uuid("session_id")
      .notNull()
      .references(() => learningSessions.id, { onDelete: "cascade" }),
    weaknessType: text("weakness_type").notNull(),
    label: text("label").notNull(),
    severity: integer("severity").notNull().default(1),
    evidence: jsonb("evidence").$type<unknown[]>().notNull().default([]),
    recommendation: text("recommendation"),
    status: text("status").notNull().default("active"),
    firstSeenAt: timestamp("first_seen_at", { withTimezone: true }).notNull().defaultNow(),
    lastSeenAt: timestamp("last_seen_at", { withTimezone: true }).notNull().defaultNow(),
    ...timestamps,
  },
  (table) => [
    uniqueIndex("weakness_items_unique_label").on(table.appUserId, table.sessionId, table.weaknessType, table.label),
    index("weakness_items_session_severity_idx").on(table.sessionId, table.status, table.severity),
    check("weakness_items_severity_check", sql`${table.severity} >= 1 and ${table.severity} <= 5`),
    check("weakness_items_status_check", sql`${table.status} in ('active', 'improving', 'resolved', 'ignored')`),
  ],
);
