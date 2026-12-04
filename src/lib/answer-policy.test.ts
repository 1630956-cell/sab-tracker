import { describe, expect, it } from "vitest";
import { answerRetentionMs, canUseSharedAnswerStores, isUsableAiAnswer, needsFreshInformation, needsWebSearch } from "./answer-policy";

describe("answer storage policy", () => {
  it("keeps stable answers reusable beyond 24 hours", () => {
    expect(answerRetentionMs("What is Meowl's income?")).toBe(30 * 24 * 60 * 60 * 1000);
  });
  it("refreshes live information after 15 minutes", () => {
    expect(answerRetentionMs("What are the latest leaks?")).toBe(15 * 60 * 1000);
  });
  it("does not let personal words disable fresh news lookup", () => {
    expect(needsFreshInformation("latest news about the creator today")).toBe(true);
  });
  it("does not share answers for contextual follow-ups", () => {
    expect(canUseSharedAnswerStores(true, false)).toBe(false);
  });

  it("does not share answers for time-sensitive questions", () => {
    expect(canUseSharedAnswerStores(false, true)).toBe(false);
  });

  it("allows standalone stable questions to use shared answers", () => {
    expect(canUseSharedAnswerStores(false, false)).toBe(true);
  });

  it("recognizes current and live information requests", () => {
    expect(needsFreshInformation("What are the latest active codes today?")).toBe(true);
    expect(needsFreshInformation("How much does Meowl make?")).toBe(false);
  });

  it("uses cached wiki evidence instead of web search for stable questions", () => {
    expect(needsWebSearch("How do I craft Bird Bros?", false, true)).toBe(false);
  });

  it("searches when neither local data nor wiki evidence answers the question", () => {
    expect(needsWebSearch("What does this newly announced unit look like?", false, false)).toBe(true);
  });

  it("still searches live requests even when cached evidence exists", () => {
    expect(needsWebSearch("What is the latest update today?", true, true)).toBe(true);
  });
});


describe("AI answer quality gate", () => {
  it("accepts a concise direct answer", () => {
    expect(isUsableAiAnswer("What is my favorite Brainrot?", "Your favorite Brainrot is Meowl.")).toBe(true);
  });

  it("rejects an echoed question", () => {
    expect(isUsableAiAnswer("What is Meowl?", "What is Meowl?")).toBe(false);
  });

  it("rejects reflection-style openings", () => {
    expect(isUsableAiAnswer("What is Meowl?", "You asked what Meowl is.")).toBe(false);
  });
});
