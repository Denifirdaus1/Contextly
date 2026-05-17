import { z } from "zod";

export const widgetTypeSchema = z.enum([
  "flashcard",
  "multiple_choice",
  "fill_blank",
  "article_picker",
  "sentence_builder",
  "translation_recall",
  "error_correction",
  "mixed_review",
]);

export const sessionExtractionSchema = z.object({
  detectedLanguage: z.string().min(1),
  sessionTitle: z.string().min(1).max(80),
  summary: z.string().min(1),
  chunkMetadata: z.array(
    z.object({
      sourceId: z.string().min(1),
      chunkIndex: z.number().int().nonnegative(),
      topic: z.string().min(1),
      skill: z.string().min(1),
      language: z.string().min(1),
      difficulty: z.string().min(1),
      grammarFocus: z.array(z.string()),
      vocabularyFocus: z.array(z.string()),
      questionPotential: z.number().int().min(0).max(100),
      extractedText: z.string().nullable(),
    }),
  ),
  vocabulary: z.array(
    z.object({
      sourceId: z.string().min(1),
      chunkIndex: z.number().int().nonnegative(),
      term: z.string().min(1),
      translation: z.string().nullable(),
      partOfSpeech: z.string().nullable(),
      article: z.string().nullable(),
      pluralForm: z.string().nullable(),
      exampleSentence: z.string().nullable(),
      difficulty: z.string().nullable(),
      confidence: z.number().min(0).max(1).nullable(),
    }),
  ),
  grammarPatterns: z.array(
    z.object({
      sourceId: z.string().min(1),
      chunkIndex: z.number().int().nonnegative(),
      title: z.string().min(1),
      explanation: z.string().nullable(),
      pattern: z.string().nullable(),
      examples: z.array(z.string()),
      difficulty: z.string().nullable(),
      confidence: z.number().min(0).max(1).nullable(),
    }),
  ),
  practiceItems: z.array(
    z.object({
      sourceId: z.string().min(1),
      chunkIndex: z.number().int().nonnegative(),
      widgetType: widgetTypeSchema,
      prompt: z.string().min(1),
      answer: z.object({
        value: z.string().min(1),
        accepted: z.array(z.string()).nullable(),
      }),
      choices: z.array(z.string()),
      explanation: z.string().nullable(),
      difficulty: z.string().nullable(),
      skill: z.string().nullable(),
      reviewPriority: z.number().int().min(0).max(100).nullable(),
    }),
  ),
  weaknessTags: z.array(
    z.object({
      weaknessType: z.string().min(1),
      label: z.string().min(1),
      severity: z.number().int().min(1).max(5),
      recommendation: z.string().nullable(),
    }),
  ),
});

export type SessionExtraction = z.infer<typeof sessionExtractionSchema>;
