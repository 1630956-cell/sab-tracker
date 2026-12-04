import { AI_CONTEXT, AI_CONTEXT_CORE } from "./ai-context";
import { getSeasonalKnowledgeContext } from "./quick-answers";
import { getVerifiedBrainrotCorrectionsContext } from "./brainrot-data-corrections";

const STOP_WORDS = new Set([
  "what", "is", "the", "a", "an", "how", "do", "does", "can", "i", "you", "it",
  "to", "of", "in", "for", "and", "or", "on", "with", "my", "me", "tell", "about",
  "please", "show", "give", "find", "get", "doesnt", "dont", "whats", "which", "who",
]);

const MAX_CONTEXT_CHARACTERS = 6_000;
const FALLBACK_CHARACTERS = 1_800;
const MAX_MATCHED_LINES = 40;
const RETRIEVAL_CACHE_LIMIT = 384;

type Posting = { index: number; weight: number };
type CacheValue = { value: string };

function normalizeForSearch(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function tokenize(text: string): string[] {
  return normalizeForSearch(text)
    .split(" ")
    .filter((word) => word.length > 1 && !STOP_WORDS.has(word));
}

function lruGet(cache: Map<string, CacheValue>, key: string): string | undefined {
  const entry = cache.get(key);
  if (!entry) return undefined;
  cache.delete(key);
  cache.set(key, entry);
  return entry.value;
}

function lruSet(cache: Map<string, CacheValue>, key: string, value: string): void {
  if (cache.has(key)) cache.delete(key);
  cache.set(key, { value });
  while (cache.size > RETRIEVAL_CACHE_LIMIT) {
    const oldest = cache.keys().next().value;
    if (oldest === undefined) break;
    cache.delete(oldest);
  }
}

// Build the inverted index once when this module is loaded. Query work is proportional
// to postings for the query's terms, not to the full context length.
const VERIFIED_CORRECTIONS_CONTEXT = getVerifiedBrainrotCorrectionsContext();
const contextLines = `${AI_CONTEXT}\n\n${getSeasonalKnowledgeContext()}\n\n${VERIFIED_CORRECTIONS_CONTEXT}`.split("\n");
const postings = new Map<string, Posting[]>();
const documentFrequency = new Map<string, number>();

for (let index = 0; index < contextLines.length; index += 1) {
  const line = contextLines[index]!;
  const terms = new Set(tokenize(line));
  for (const term of terms) {
    const list = postings.get(term) ?? [];
    list.push({ index, weight: line.toLowerCase().includes(`**${term}**`) ? 4 : 1 });
    postings.set(term, list);
    documentFrequency.set(term, (documentFrequency.get(term) ?? 0) + 1);
  }
}

// Rare terms carry more information than common words such as "secret" or "income".
const inverseDocumentFrequency = new Map<string, number>();
for (const [term, frequency] of documentFrequency) {
  inverseDocumentFrequency.set(term, Math.log(1 + (contextLines.length + 1) / (frequency + 1)));
}

const retrievalCache = new Map<string, CacheValue>();

function fallbackContext(maxCharacters: number): string {
  if (maxCharacters <= 0) return "";
  // Always retain verified overrides in fallback context. Reserve their characters
  // first so a stale generated snapshot cannot contradict a corrected record.
  const correctionSuffix = VERIFIED_CORRECTIONS_CONTEXT ? `\n\n${VERIFIED_CORRECTIONS_CONTEXT}` : "";
  const coreLimit = Math.max(0, Math.min(FALLBACK_CHARACTERS, maxCharacters - correctionSuffix.length));
  return `${AI_CONTEXT_CORE.slice(0, coreLimit)}${correctionSuffix}`.slice(0, maxCharacters);
}

/**
 * Retrieves only the most relevant pre-indexed database lines for a question.
 * Results are cached by normalized query and output size.
 */
export function retrieveAiContext(
  question: string,
  maxCharacters = MAX_CONTEXT_CHARACTERS,
): string {
  const limit = Math.max(0, Math.min(Math.floor(maxCharacters), 24_000));
  if (limit === 0) return "";

  const normalizedQuestion = normalizeForSearch(question);
  const cacheKey = `${limit}:${normalizedQuestion}`;
  const cached = lruGet(retrievalCache, cacheKey);
  if (cached !== undefined) return cached;

  const terms = [...new Set(tokenize(question))];
  if (terms.length === 0) {
    const fallback = fallbackContext(limit);
    lruSet(retrievalCache, cacheKey, fallback);
    return fallback;
  }

  const scores = new Map<number, number>();
  for (const term of terms) {
    const idf = inverseDocumentFrequency.get(term) ?? 1;
    const termWeight = 1 + idf;
    for (const posting of postings.get(term) ?? []) {
      scores.set(posting.index, (scores.get(posting.index) ?? 0) + posting.weight * termWeight);
    }
  }

  if (scores.size === 0) {
    const fallback = fallbackContext(limit);
    lruSet(retrievalCache, cacheKey, fallback);
    return fallback;
  }

  const selected = [...scores.entries()]
    .sort((a, b) => b[1] - a[1] || a[0] - b[0])
    .slice(0, MAX_MATCHED_LINES)
    .map(([index]) => index)
    .sort((a, b) => a - b);

  let result = "";
  for (const index of selected) {
    const line = contextLines[index]!;
    const addition = result ? `\n${line}` : line;
    if (result.length + addition.length > limit) {
      if (!result) result = line.slice(0, limit);
      break;
    }
    result += addition;
  }

  const final = result.length >= 150 ? result : fallbackContext(limit);
  lruSet(retrievalCache, cacheKey, final);
  return final;
}

/** Useful for tests or hot-reload hooks after replacing the source context. */
export function clearAiRetrievalCache(): void {
  retrievalCache.clear();
}

/** Lightweight diagnostics; does not expose the database contents. */
export function getAiRetrievalStats(): { lines: number; terms: number; cacheEntries: number } {
  return { lines: contextLines.length, terms: postings.size, cacheEntries: retrievalCache.size };
}
