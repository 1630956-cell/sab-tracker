import { describe, expect, it } from "vitest";
import { compactAnswer } from "./answer-format";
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
  it("formats general answers, not just personal facts", () => {
    expect(compactAnswer("**Strawberry Elephant**\nOG\n$750M/s"))
      .toBe("strawberryelephantog$750m/s");
  });
  it("preserves numeric decimal values", () => {
    expect(compactAnswer("1.25×")).toBe("1.25×");
  });
  it("does not alter the required abuse refusal", () => {
    expect(compactAnswer("Can't help you with that.")).toBe("Can't help you with that.");
  });
});