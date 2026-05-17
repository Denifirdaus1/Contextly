const focusMap: Record<string, string[]> = {
  grammar_vocabulary: ["grammar", "vocabulary"],
  conversation: ["conversation", "speaking"],
  writing: ["writing", "correction"],
  review_test: ["review", "test"],
};

export function resolveLearningFocus(value: FormDataEntryValue | null) {
  const key = typeof value === "string" ? value : "grammar_vocabulary";

  return focusMap[key] ?? focusMap.grammar_vocabulary;
}
