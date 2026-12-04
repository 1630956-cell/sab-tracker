/** Time-sensitive facts must refresh even when a query also mentions a personal fact. */
export function isTimeSensitiveQuestion(prompt: string): boolean {
  return /\b(active|working|current|currently|latest|newest|upcoming|next|today|tonight|right now|live|leaks?|leaked|rumou?rs?|news|player count|latest tweet|announcements?)\b/i.test(prompt);
}

/** Stable answers refresh after 30 days; live answers after 15 minutes. */
export function answerRetentionMs(prompt: string): number {
  return isTimeSensitiveQuestion(prompt) ? 15 * 60 * 1000 : 30 * 24 * 60 * 60 * 1000;
}

/** Policies for shared answer storage and time-sensitive or deep-lookup questions. */
export function needsFreshInformation(prompt: string): boolean {
  const p = prompt.toLowerCase();
  return isTimeSensitiveQuestion(p) || /\b(lucky\s*blocks?|pot|fuse|machine|ritual|drops?|obtain|how\s+to\s+get|where\s+to\s+find|chest|crate|spin)\b/i.test(p);
}

/** Shared answers are safe only for standalone, non-live questions. */
export function canUseSharedAnswerStores(hasHistory: boolean, needsFreshInfo: boolean): boolean {
  return !hasHistory && !needsFreshInfo;
}

/** Local or cached wiki evidence avoids a slow web search; genuinely live requests still search. */
export function needsWebSearch(prompt: string, hasLocalData: boolean, hasWikiData: boolean): boolean {
  return isTimeSensitiveQuestion(prompt) || (!hasLocalData && !hasWikiData);
}

/** Reject empty, echoed, or reflection-style model output before it is shown. */
export function isUsableAiAnswer(prompt: string, answer: string): boolean {
  const clean = answer.trim();
  if (clean.length < 2 || clean.length > 4000) return false;
  const normalize = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  if (normalize(clean) === normalize(prompt)) return false;
  if (/^(you asked|your question (?:is|was)|let me (?:repeat|restate)|here is what you asked)\b/i.test(clean)) return false;
  return true;
}
