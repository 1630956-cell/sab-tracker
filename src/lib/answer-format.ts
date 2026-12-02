/** Join all values into strictly one continuous lowercase word without spaces. */
export function compactAnswer(answer: string): string {
  if (answer === "Can't help you with that.") return answer;
  return answer
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/\b(?:and\s+)?your\s+[^,;:.!?\n]*?\s+is\s+/gi, "")
    .replace(/(?:^|\n)\s*(?:answer|result)\s*:\s*/gi, "")
    .replace(/[`*_#]/g, "")
    .replace(/[\s,;:!?'"“”‘’()[\]{}·—–\/\-+]/g, "")
    .replace(/\.(?!\d)/g, "")
    .toLowerCase()
    .trim();
}

/** Shared presentation for all answers — strictly 1 word only. */
export function formatAnswer(_question: string, answer: string): string {
  if (answer === "Can't help you with that.") return answer;
  return compactAnswer(answer);
}
