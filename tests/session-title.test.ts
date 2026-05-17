import { describe, expect, it } from "vitest";

import { resolveLearningFocus } from "@/features/session/session-preferences";
import { createSessionTitle } from "@/features/session/session-title";

describe("createSessionTitle", () => {
  it("falls back for empty prompts", () => {
    expect(createSessionTitle("   ")).toBe("Untitled session");
  });

  it("normalizes whitespace", () => {
    expect(createSessionTitle("German   dative\narticles")).toBe("German dative articles");
  });

  it("keeps long titles bounded", () => {
    expect(createSessionTitle("a".repeat(80))).toHaveLength(64);
  });
});

describe("resolveLearningFocus", () => {
  it("maps composer focus controls to persisted tags", () => {
    expect(resolveLearningFocus("conversation")).toEqual(["conversation", "speaking"]);
  });

  it("falls back to grammar and vocabulary", () => {
    expect(resolveLearningFocus("unknown")).toEqual(["grammar", "vocabulary"]);
  });
});
