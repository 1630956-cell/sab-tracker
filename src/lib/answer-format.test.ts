import { describe, expect, it } from "vitest";
import { compactAnswer, formatAnswer } from "./answer-format";
import { quickAnswer } from "./quick-answers";

describe("compact answers", () => {
  it("joins the requested name, cat, and taco values", () => {
    const answer = quickAnswer("What is my name, cat's name and favorite tacos?");
    expect(answer).not.toBeNull();
    expect(compactAnswer(answer ?? "")).toBe("sammynovacarneasada");
  });
  it("applies to other facts and preserves their order", () => {
    expect(compactAnswer(quickAnswer("favorite mutation and my name") ?? ""))
      .toBe("yingyangsammy");
  });
  it("keeps normal game answers readable", () => {
    expect(formatAnswer("What is the best Secret?", "Los Dragons — Secret · $425M/s"))
      .toBe("Los Dragons — Secret · $425M/s");
  });

  it("preserves readable multi-line answers", () => {
    expect(formatAnswer("Compare two Brainrots", "Meowl — $600M/s\nStrawberry Elephant — $750M/s"))
      .toBe("Meowl — $600M/s\nStrawberry Elephant — $750M/s");
  });
  it("uses the shared formatter for composite personal facts", () => {
    expect(formatAnswer("my name cat name and favorite tacos", quickAnswer("my name cat name and favorite tacos") ?? ""))
      .toBe("sammynovacarneasada");
  });
  it("preserves numeric decimal values", () => {
    expect(compactAnswer("1.25×")).toBe("1.25×");
  });
  it("does not alter the required abuse refusal", () => {
    expect(compactAnswer("Can't help you with that.")).toBe("Can't help you with that.");
  });
});