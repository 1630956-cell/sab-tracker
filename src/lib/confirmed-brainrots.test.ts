import { describe, expect, it } from "vitest";
import { confirmedBrainrotAnswer } from "./confirmed-brainrots";

describe("user-confirmed Christmas knowledge", () => {
  it("confirms X Mas Moby, including the Xmas spelling", () => {
    expect(confirmedBrainrotAnswer("Is Xmas Moby confirmed?")).toBe("Yes");
  });
  it("confirms Santa Santa Santa", () => {
    expect(confirmedBrainrotAnswer("Is Santa Santa Santa confirmed?")).toBe("Yes");
  });
  it("identifies Santa Santa Santa as a Dug dug dug reskin", () => {
    expect(confirmedBrainrotAnswer("What is Santa Santa Santa a reskin of?")).toBe("Dug dug dug");
  });
  it("does not give the reskin its original unit's income", () => {
    expect(confirmedBrainrotAnswer("Santa Santa Santa income")).toBe("Unknown");
  });
});