import { describe, expect, it } from "vitest";

import {
  estimateSourceTokens,
  estimateTextTokens,
  resolveContextFile,
  sanitizeStorageFileName,
} from "@/features/session/context-file-policy";

describe("context file policy", () => {
  it("accepts text, markdown, pdf, and image sources", () => {
    expect(resolveContextFile({ name: "notes.txt", type: "text/plain", size: 100 }).sourceType).toBe("text_file");
    expect(resolveContextFile({ name: "lesson.md", type: "", size: 100 }).sourceType).toBe("markdown_file");
    expect(resolveContextFile({ name: "lesson.md", type: "text/x-markdown", size: 100 }).mediaType).toBe(
      "text/markdown",
    );
    expect(resolveContextFile({ name: "worksheet.pdf", type: "application/pdf", size: 100 }).processingStrategy).toBe(
      "model_pdf",
    );
    expect(resolveContextFile({ name: "scan.jpeg", type: "image/jpeg", size: 100 }).processingStrategy).toBe(
      "model_vision",
    );
  });

  it("rejects unsupported files", () => {
    expect(() => resolveContextFile({ name: "archive.zip", type: "application/zip", size: 100 })).toThrow(
      /supports/,
    );
  });

  it("estimates text and model-file token budgets", () => {
    expect(estimateTextTokens("abcd")).toBe(1);
    expect(estimateSourceTokens({ modality: "image", sizeBytes: 100, text: null })).toBeGreaterThanOrEqual(1_000);
    expect(estimateSourceTokens({ modality: "pdf", sizeBytes: 100, text: null })).toBeGreaterThanOrEqual(1_500);
  });

  it("sanitizes storage filenames without removing extensions", () => {
    expect(sanitizeStorageFileName("../My Lesson?.pdf")).toBe("..-My-Lesson-.pdf");
  });
});
