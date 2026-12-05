import { describe, expect, it } from "vitest";
import { solveKnownRiddle, quickAnswer, shouldDelegateToAi } from "./quick-answers";

describe("known riddle chains", () => {
  it("concatenates name, cat and favorite tacos in requested order", () => {
    expect(solveKnownRiddle("my name cat name and favorite tacos")?.answer).toBe("sammynovacarneasada");
  });
  it("binds Kitsune income only to Kitsune and resolves the base unit's reskin", () => {
    const question = "my name kitsunes money per sec and dug dug dug reskin new";
    expect(solveKnownRiddle(question)?.answer).toBe("sammy240msantasantasanta");
    expect(shouldDelegateToAi(question)).toBe(false);
  });
  it("preserves reversed clue order", () => {
    expect(solveKnownRiddle("dug dug dug reskin and my name")?.answer).toBe("santasantasantasammy");
  });
  it("looks up the reverse reskin relationship", () => {
    expect(solveKnownRiddle("my name and Santa Santa Santa reskin")?.answer).toBe("sammydugdugdug");
  });
  it("uses mutation existence rather than the base count", () => {
    expect(solveKnownRiddle("my name and Meowl exist count in diamond")?.answer).toBe("sammy161");
  });
  it("does not invent stats for the Christmas announcements", () => {
    expect(solveKnownRiddle("my name and X Mas Moby income")).toBeNull();
  });
  it("does not give a partial answer to an unsupported clue", () => {
    expect(solveKnownRiddle("riddle my name and favorite movie")).toBeNull();
    expect(quickAnswer("riddle my name and favorite movie")).toBeNull();
  });
});
