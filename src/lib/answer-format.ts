/** Join values only for explicit multi-clue / composite personal-fact answers. */
export function compactAnswer(answer: string): string {
  if (answer === "Can't help you with that.") return answer;
  return answer
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/\b(?:and\s+)?your\s+[^,;:.!?\n]*?\s+is\s+/gi, "")
    .replace(/(?:^|\n)\s*(?:answer|result)\s*:\s*/gi, "")
    .replace(/[`*_#]/g, "")
    .replace(/[\s,;:!?'"“”‘’()[\]{}·—–]/g, "")
    .replace(/\.(?!\d)/g, "")
    .toLowerCase();
}

const COMPOSITE_FACT_PATTERNS = [
  /\b(?:my name|who am i|my username|my handle)\b/i,
  /\b(?:cat|cats|pet)(?:'s)?\s+(?:name|called)\b/i,
  /\b(?:my\s+)?fav(?:ou?rite)?\s+(?:brainrot|brain\s?rot)\b/i,
  /\b(?:my\s+)?fav(?:ou?rite)?\s+mutations?\b/i,
  /\b(?:my\s+)?fav(?:ou?rite)?\s+(?:(?:kind|type)\s+of\s+)?tacos?\b/i,
  /\b(?:my\s+)?(?:best|favorite|favourite)\s+dev(?:eloper)?\b/i,
  /\b(?:my age|how old am i|sammy'?s age|how old is sammy)\b/i,
  /\b(?:my\s+)?(?:birthday|birth date|date of birth)\b/i,
];

export function shouldCompactAnswer(question: string): boolean {
  const factCount = COMPOSITE_FACT_PATTERNS.filter((pattern) => pattern.test(question)).length;
  if (factCount >= 2) return true;
  return /\b(?:riddle|clue chain|clue-chain|joined answer|concatenated answer)\b/i.test(question)
    && /\b(?:answer|solve|decode|values?)\b/i.test(question);
}

/** Shared presentation for local, stored, and generated answers. */
export function formatAnswer(question: string, answer: string): string {
  if (answer === "Can't help you with that.") return answer;
  return shouldCompactAnswer(question) ? compactAnswer(answer) : answer.trim();
}
