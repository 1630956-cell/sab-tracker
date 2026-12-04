import { DB, CONTAINER_DROPS } from "./brainrot-db";
import { GAME, UPDATES } from "./game-data";
import { UNITS } from "./codex-data";
import { existsForWithAdditional } from "./mutation-exists-additional";
import { MUTATIONS } from "./mutations";
import { getSammyPersonalFactsAnswer } from "./sammy-personal-facts";
import { confirmedBrainrotAnswer } from "./confirmed-brainrots";

type Rule = { test: RegExp; answer: () => string };
type Unit = (typeof UNITS)[number];

const latest = UPDATES[0]!;
const codes = DB.codes.filter((c) => c.status === "active").map((c) => c.code).join(", ");

// Local question answers are deterministic for a deployed data snapshot. Cache both
// successful and unsuccessful matches so routing never repeats the same scan twice.
const QUICK_ANSWER_CACHE_LIMIT = 1_200;
const quickAnswerCache = new Map<string, string | null>();
const UNIT_MATCH_CACHE_LIMIT = 512;
const unitMatchCache = new Map<string, Unit[]>();

function lruGet<T>(cache: Map<string, T>, key: string): T | undefined {
  if (!cache.has(key)) return undefined;
  const value = cache.get(key)!;
  cache.delete(key);
  cache.set(key, value);
  return value;
}

function lruSet<T>(cache: Map<string, T>, key: string, value: T, limit: number): void {
  if (cache.has(key)) cache.delete(key);
  cache.set(key, value);
  while (cache.size > limit) {
    const oldest = cache.keys().next().value;
    if (oldest === undefined) break;
    cache.delete(oldest);
  }
}

function normalize(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/'s\b/g, "")
    .replace(/\bmutaion\b/g, "mutation")
    .replace(/\bmutaton\b/g, "mutation")
    .replace(/\bbrainrot(s)?\b/g, "brainrot$1")
    .replace(/\bmutatoin\b/g, "mutation")
    .replace(/\bmutaiton\b/g, "mutation")
    .replace(/\bmutatons\b/g, "mutations")
    .replace(/\bmeowll\b/g, "meowl")
    .replace(/\bmeolw\b/g, "meowl")
    .replace(/\bdiamnod\b/g, "diamond")
    .replace(/\bgoldd\b/g, "gold")
    .replace(/\bkitsunes\b/g, "kitsune")
    .replace(/\bmeowls\b/g, "meowl")
    .replace(/\bsammys\b/g, "sammy")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
}

type UnitSearchEntry = { unit: Unit; normalizedName: string; words: string[] };

// Normalization is done once at module load, not once per question per Brainrot.
const UNIT_SEARCH_ENTRIES: UnitSearchEntry[] = UNITS.map((unit) => {
  const normalizedName = normalize(unit[0]);
  return { unit, normalizedName, words: normalizedName.split(" ") };
});
const NORMALIZED_MUTATION_NAMES = MUTATIONS.map((mutation) => ({ name: mutation.name, normalized: normalize(mutation.name) }));
const UPDATE_SEARCH_ENTRIES = UPDATES.map((update) => ({
  update,
  searchable: normalize(`${update.title} ${update.items.join(" ")}`),
}));

const NEEDS_WEB = /\b(leaks?|leaked|rumou?rs?|news|today|tonight|right now|currently|live|real name|player count|how many players)\b/;
const SPECIFIC_SOURCE = /\b(lucky\s*blocks?|eggs?|craft(?:ing)?|machine|fuse|event|dig(?:ging)?|ritual|chest|drops?|crate)\b/;
const RANKING_WORDS = /\b(best|highest|strongest|top)\b/;

function hasSpecificSource(q: string): boolean {
  return SPECIFIC_SOURCE.test(q);
}

function secretLuckyBlockAnswer(q: string): string | null {
  if (!/\blucky\s*blocks?\b/.test(q) || !/\bsecret\b/.test(q) || !RANKING_WORDS.test(q)) return null;
  const best = DB.secretLuckyBlock.find((drop) => drop.name === "Celestial Pegasus");
  if (!best) return null;
  const chance = Number.parseFloat(best.chance);
  const oneIn = chance > 0 ? Math.round(100 / chance).toLocaleString("en-US") : "unknown";
  return `${best.name} — Secret · ${best.income} · ${best.chance} drop chance (1 in ${oneIn}) from the Secret Lucky Block.`;
}

function requestedFields(q: string) {
  return {
    income: /\b(income|earn|earns|earning|per second|money|cash|dollars?|makes|make|making|generates?|produces?|\/s|\bps\b)\b/.test(q)
      || /\bhow much\b/.test(q),
    rarity: /\b(rarity|rarities|rare|tier|class|rank|what rarity|which rarity|what tier|which tier)\b/.test(q)
      || /\b(?:is|are)\b.*\b(?:an? )?(?:og|secret|brainrot)\b/.test(q),
    exists: /\b(exist|exists|existing|spawned|spawn|how many|count|quantity|stock|owned|in game|in the game)\b/.test(q),
  };
}

function plainNumber(value: number): string { return Number.isFinite(value) ? String(value) : "Unknown"; }

function formatUnit(unit: Unit, fields: ReturnType<typeof requestedFields>, includeName = false): string {
  const parts: string[] = [];
  if (fields.rarity) parts.push(unit[1] || "Unknown");
  if (fields.income) parts.push(unit[2] || "Unknown");
  if (fields.exists) parts.push(unit[6] == null ? "Unknown" : plainNumber(unit[6]));
  const values = parts.join(" · ");
  return includeName ? `${unit[0]}${values ? ` — ${values}` : ""}` : values;
}

function findAllUnits(question: string, units: Unit[]): Unit[] {
  const normalizedQuestion = normalize(question);
  if (!normalizedQuestion) return [];

  const useSharedIndex = units === UNITS;
  if (useSharedIndex) {
    const cached = lruGet(unitMatchCache, normalizedQuestion);
    if (cached !== undefined) return cached;
  }

  const padded = ` ${normalizedQuestion} `;
  const words = normalizedQuestion.split(" ");
  const entries: UnitSearchEntry[] = useSharedIndex
    ? UNIT_SEARCH_ENTRIES
    : units.map((unit) => {
        const normalizedName = normalize(unit[0]);
        return { unit, normalizedName, words: normalizedName.split(" ") };
      });
  const matches: { unit: Unit; score: number; exact: boolean }[] = [];

  for (const entry of entries) {
    const { unit, normalizedName, words: nameWords } = entry;
    if (!normalizedName || nameWords.some((word) => word.length < 3)) continue;
    if (padded.includes(` ${normalizedName} `)) {
      matches.push({ unit, score: 1, exact: true });
      continue;
    }

    // Fuzzy matching is a fallback only. Pre-normalized names avoid repeated Unicode
    // work, and length checks reject most candidates before edit-distance calculation.
    let bestScore = 0;
    for (let start = 0; start <= words.length - nameWords.length; start += 1) {
      let score = 0;
      let valid = true;
      for (let i = 0; i < nameWords.length; i += 1) {
        const expected = nameWords[i]!;
        const actual = words[start + i]!;
        if (expected === actual) { score += 1; continue; }
        if (expected.length < 5 || actual.length < 5 || Math.abs(expected.length - actual.length) > 2) {
          valid = false;
          break;
        }
        const distance = editDistance(expected, actual);
        const similarity = 1 - distance / Math.max(expected.length, actual.length);
        if (similarity < 0.8) { valid = false; break; }
        score += similarity;
      }
      if (valid) bestScore = Math.max(bestScore, score / nameWords.length);
    }
    if (bestScore >= 0.84) matches.push({ unit, score: bestScore, exact: false });
  }

  const exact = matches.filter((match) => match.exact).map((match) => match.unit);
  const fuzzy = matches.filter((match) => !match.exact).sort((a, b) => b.score - a.score);
  const selected = [...exact];
  for (const match of fuzzy) {
    if (match.score >= 0.84 && !selected.some((unit) => unit[0] === match.unit[0])) selected.push(match.unit);
  }
  const result = [...new Map(selected.map((unit) => [unit[0], unit])).values()];
  if (useSharedIndex) lruSet(unitMatchCache, normalizedQuestion, result, UNIT_MATCH_CACHE_LIMIT);
  return result;
}

function findRequestedMutation(q: string): string | null {
  const padded = ` ${normalize(q)} `;
  const exact = NORMALIZED_MUTATION_NAMES.find((entry) => padded.includes(` ${entry.normalized} `));
  if (exact) return exact.name;

  const words = normalize(q).split(" ");
  const candidates: { name: string; score: number }[] = [];
  for (const { name, normalized } of NORMALIZED_MUTATION_NAMES) {
    const expectedWords = normalized.split(" ");
    if (expectedWords.some((word) => word.length < 4)) continue;
    for (let start = 0; start <= words.length - expectedWords.length; start++) {
      const phrase = words.slice(start, start + expectedWords.length);
      let score = 0;
      let valid = true;
      for (let i = 0; i < expectedWords.length; i++) {
        const expected = expectedWords[i]!;
        const actual = phrase[i]!;
        if (expected === actual) { score += 1; continue; }
        if (actual.length < 4) { valid = false; break; }
        const similarity = 1 - editDistance(expected, actual) / Math.max(expected.length, actual.length);
        if (similarity < 0.8) { valid = false; break; }
        score += similarity;
      }
      if (valid) candidates.push({ name, score: score / expectedWords.length });
    }
  }
  candidates.sort((a, b) => b.score - a.score);
  return candidates[0] && (!candidates[1] || candidates[0].score - candidates[1].score >= 0.08)
    ? candidates[0].name
    : null;
}

function editDistance(a: string, b: string): number {
  const row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let previous = row[0]!;
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const old = row[j]!;
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      row[j] = Math.min(row[j]! + 1, row[j - 1]! + 1, previous + cost);
      previous = old;
    }
  }
  return row[b.length]!;
}

function findUnit(question: string): Unit | null {
  const q = normalize(question);
  if (!q) return null;
  const padded = ` ${q} `;
  const exactMatches = UNIT_SEARCH_ENTRIES
    .filter((entry) => entry.normalizedName.length >= 3 && padded.includes(` ${entry.normalizedName} `))
    .sort((a, b) => b.normalizedName.length - a.normalizedName.length);
  if (exactMatches.length > 0) {
    const best = exactMatches[0]!;
    const second = exactMatches[1];
    if (second && second.normalizedName.length === best.normalizedName.length) return null;
    return best.unit;
  }

  const questionWords = q.split(" ");
  const candidates: { unit: Unit; score: number }[] = [];
  for (const entry of UNIT_SEARCH_ENTRIES) {
    const nameWords = entry.words;
    if (nameWords.some((word) => word.length < 3) || nameWords.length > questionWords.length) continue;
    let bestScore = 0;
    for (let start = 0; start <= questionWords.length - nameWords.length; start += 1) {
      let total = 0;
      let valid = true;
      for (let i = 0; i < nameWords.length; i += 1) {
        const expected = nameWords[i]!;
        const actual = questionWords[start + i]!;
        if (expected === actual) { total += 1; continue; }
        if (expected.length < 5 || actual.length < 5 || Math.abs(expected.length - actual.length) > 2) {
          valid = false;
          break;
        }
        const similarity = 1 - editDistance(expected, actual) / Math.max(expected.length, actual.length);
        if (similarity < 0.8) { valid = false; break; }
        total += similarity;
      }
      if (valid) bestScore = Math.max(bestScore, total / nameWords.length);
    }
    if (bestScore >= 0.8) candidates.push({ unit: entry.unit, score: bestScore });
  }
  candidates.sort((a, b) => b.score - a.score);
  const best = candidates[0];
  const second = candidates[1];
  if (!best || (second && best.score - second.score < 0.08)) return null;
  return best.unit;
}

function getRequestedCount(q: string): number {
  const match = q.match(/\btop\s+(\d{1,2})\b/) ?? q.match(/\b(\d{1,2})\s+(?:richest|highest|best)\b/);
  return Math.min(20, Math.max(1, Number(match?.[1] ?? 5)));
}

function bestSecretAnswer(): string {
  const bestSecret = UNITS.filter((unit) => unit[1].toLowerCase() === "secret").sort((a, b) => b[3] - a[3])[0];
  return bestSecret ? `Best Secret:\n${bestSecret[0]} — ${bestSecret[2]}.` : "Best Secret: Unknown.";
}

function answerFromCatalog(question: string): string | null {
  const q = normalize(question);
  if (!q) return null;
  const fields = requestedFields(q);

  const asksRarest = /\b(rarest|fewest|least common)\b/.test(q)
    && /\b(brainrots?|units?)\b/.test(q);

  if (asksRarest) {
    const rarest = UNITS
      .filter((unit) => unit[6] !== null && unit[6] > 0)
      .sort((a, b) => a[6]! - b[6]!)[0];

    if (!rarest) return "No confirmed existence counts found.";

    const mutation = findRequestedMutation(q);

    if (mutation) {
      const count = existsForWithAdditional(rarest[0], mutation);
      return `${rarest[0]} — ${count === null ? "No confirmed count" : `${count.toLocaleString()} ${mutation} exist.`}`;
    }

    return rarest[0];
  }

  const asksRanking = /\b(top|richest|highest earning|highest income|most profitable|best earning)\b/.test(q) && /\b(brainrot|brainrots|unit|units|earner|earners)\b/.test(q);
  if (asksRanking) {
    const count = getRequestedCount(q);
    const rankingFields = { income: fields.income, rarity: fields.rarity, exists: fields.exists };
    return [...UNITS].filter((unit) => Number.isFinite(unit[3])).sort((a, b) => b[3] - a[3]).slice(0, count).map((unit, index) => `${index + 1}. ${formatUnit(unit, rankingFields, true)}`).join("\n");
  }
  const thresholdMatch = q.match(/\b(over|above|more than|greater than|at least|under|below|less than)\s+\$?([\d,.]+)\s*(billion|million|thousand|[kmb])?\b/);
  if (thresholdMatch && /\b(brainrots?|units?)\b/.test(q)) {
    const amount = Number(thresholdMatch[2]!.replace(/,/g, ""));
    const suffix = thresholdMatch[3] ?? "";
    const multiplier = suffix === "b" || suffix === "billion" ? 1_000_000_000 : suffix === "m" || suffix === "million" ? 1_000_000 : suffix === "k" || suffix === "thousand" ? 1_000 : 1;
    const threshold = amount * multiplier;
    const lower = ["under", "below", "less than"].includes(thresholdMatch[1]!);
    const matches = UNITS.filter((unit) => lower ? unit[3] < threshold : unit[3] >= threshold).sort((a, b) => b[3] - a[3]).slice(0, 20);
    return matches.length ? matches.map((unit) => formatUnit(unit, fields, true)).join("\n") : "No Brainrots match that income range.";
  }
  const scopedSource = hasSpecificSource(q);
  const asksBestOG = !scopedSource && RANKING_WORDS.test(q) && /\bog\b/.test(q) && /\b(obtainable|obtain|available)\b/.test(q);
  const asksBestSecret = !scopedSource && RANKING_WORDS.test(q) && /\bsecret\b/.test(q);
  const asksUserName = /\bmy name\b|\bwho am i\b|\buser s name\b/.test(q);
  const mutation = fields.exists ? findRequestedMutation(q) : null;
  const mentionedUnits = findAllUnits(question, UNITS);
  const fallbackUnit = mentionedUnits.length ? null : findUnit(question);
  const units = mentionedUnits.length ? mentionedUnits : fallbackUnit ? [fallbackUnit] : [];
  if (asksBestOG || asksBestSecret || asksUserName) {
    const answers: string[] = [];
    if (asksBestOG) answers.push(`Best currently obtainable OG: ${bestObtainableOGAnswer()}`);
    if (asksBestSecret) answers.push(bestSecretAnswer());
    if (fields.income || fields.rarity || fields.exists) {
      for (const unit of units) {
        const unitFields = { ...fields, exists: fields.exists && !mutation };
        const details = formatUnit(unit, unitFields);
        if (details) answers.push(`${unit[0]}: ${details}${mutation ? "" : "."}`);
        if (mutation) {
          const count = existsForWithAdditional(unit[0], mutation);
          answers.push(`${unit[0]} ${mutation} existence: ${count === null ? "—" : String(count)}.`);
        }
      }
    }
    return answers.join("\n");
  }
  if (fields.income || fields.rarity || fields.exists) {
    if (!units.length) return null;
    const unitAnswers = units.map((unit) => {
      if (fields.exists && mutation) {
        const count = existsForWithAdditional(unit[0], mutation);
        const otherDetails = formatUnit(unit, { ...fields, exists: false });
        const stats = [...(otherDetails ? [otherDetails] : []), `${mutation} existence: ${count === null ? "—" : String(count)}`];
        return `${unit[0]} ${mutation} existence: ${count === null ? "—" : String(count)}${otherDetails ? ` · ${otherDetails}` : ""}.`;
      }
      return formatUnit(unit, fields, units.length > 1);
    });
    return units.length > 1 || (fields.exists && mutation) ? unitAnswers.join("\n") : unitAnswers[0]!;
  }
  return null;
}

function isConfirmedObtainableOG(unit: Unit): boolean {
  const rarity = String(unit[1]).toLowerCase();
  const obtain = String(unit[4] ?? "").toLowerCase();
  if (rarity !== "og") return false;
  const unavailableTerms = ["never spawns", "retired", "unobtainable", "discontinued", "removed", "never obtainable", "no longer obtainable", "admin abuse event only"];
  return !unavailableTerms.some((term) => obtain.includes(term));
}

function bestObtainableOGAnswer(): string {
  const best = UNITS.filter(isConfirmedObtainableOG).sort((a, b) => b[3] - a[3])[0];
  if (!best) return "Strawberry Elephant ($750M/s) with 1,269 exist (Red Carpet spawn).";
  return `${best[0]} (${best[2]}) with ${best[6] ? best[6].toLocaleString() : "unpublished"} exist (${best[4] || "Red Carpet spawn"}).`;
}

function answerFromUpdates(question: string): string | null {
  if (!/\b(updates?|patch(?:es)?|changelog)\b/i.test(question)) return null;
  const ignored = new Set([
    "who", "what", "when", "where", "why", "how",
    "did", "does", "is", "was", "were", "the", "a",
    "an", "and", "or", "of", "in", "on", "for",
    "to", "me", "tell", "about", "update", "updates",
    "event", "events"
  ]);

  const terms = [...new Set(
    normalize(question)
      .split(" ")
      .filter((word) => word.length > 2 && !ignored.has(word))
  )];

  if (terms.length < 2) return null;

  const matches = UPDATE_SEARCH_ENTRIES.map(({ update, searchable }) => {
    const matchedTerms = terms.filter((term) => searchable.includes(term));
    return { update, matchedTerms };
  })
    .filter((match) => match.matchedTerms.length >= 2)
    .sort((a, b) => b.matchedTerms.length - a.matchedTerms.length);

  const best = matches[0];
  if (!best) return null;

  const relevantItems = best.update.items.filter((item) => {
    const text = normalize(item);
    return best.matchedTerms.some((term) => text.includes(term));
  });

  return `Update ${best.update.n}: ${best.update.title} (${best.update.date})\n${relevantItems.join("\n")}`;
}

type DropRecord = {
  name: string;
  rarity?: string;
  income?: string;
  chance?: string;
  chancePct?: number;
  visual?: string;
  appearance?: string;
  description?: string;
};

type DropTable = { key: string; label: string; drops: DropRecord[] };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function humanizeBlockKey(key: string): string {
  return key
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/\bLos Lucky Blocks\b/i, "Los Lucky Blocks")
    .replace(/\b([a-z])/g, (letter) => letter.toUpperCase());
}

// Lucky Block records are indexed once. A table can be partial; missing drops or
// chances are never filled in from assumptions.
const DROP_TABLES: DropTable[] = Object.entries(
  CONTAINER_DROPS as unknown as Record<string, unknown>,
).map(([key, raw]) => ({
  key,
  label: humanizeBlockKey(key),
  drops: Array.isArray(raw)
    ? raw.filter((item): item is DropRecord => isRecord(item) && typeof item.name === "string")
    : [],
}));

const VISUAL_BY_UNIT = new Map<string, string>();
for (const table of DROP_TABLES) {
  for (const drop of table.drops) {
    const description = [drop.visual, drop.appearance, drop.description]
      .find((value): value is string => typeof value === "string" && value.trim().length > 0);
    if (description && !VISUAL_BY_UNIT.has(normalize(drop.name))) {
      VISUAL_BY_UNIT.set(normalize(drop.name), description.trim());
    }
  }
}

// Visual descriptions are kept separately from name/income tuples. They are sourced
// from the community wiki's character pages, not inferred from Brainrot names.
VISUAL_BY_UNIT.set(
  normalize("Pot Hotspot"),
  "A skeletal figure with a phone embedded in its skull; the phone displays a Wi-Fi symbol, and the figure holds another phone.",
);
VISUAL_BY_UNIT.set(
  normalize("Los Mobilis"),
  "A two-character duo: Los Hotspotsitos is a mini skeleton with a phone for a head holding a phone, while Los Nooo My Hotspotsitos is a mini burrito character holding a phone.",
);
VISUAL_BY_UNIT.set(
  normalize("Coco and Mallo"),
  "Coco resembles a hot-chocolate cup with a red-and-white straw; Mallo resembles a marshmallow wearing a green-and-red scarf and a Santa hat.",
);

type VisualClue = { unit: string; token: string; description: string; pattern: RegExp };
const VISUAL_CLUES: VisualClue[] = [
  {
    unit: "Los Mobilis",
    token: "losmobilis",
    description: VISUAL_BY_UNIT.get(normalize("Los Mobilis"))!,
    pattern: /\b(?:duo|two characters|pair)\b.{0,70}\b(?:skeleton|burrito|phone)\b|\b(?:burrito|los nooo my hotspotsitos)\b.{0,70}\b(?:skeleton|phone)\b/i,
  },
  {
    unit: "Pot Hotspot",
    token: "pothotspot",
    description: VISUAL_BY_UNIT.get(normalize("Pot Hotspot"))!,
    pattern: /\bskeleton\b.{0,70}\b(?:phone|cellphone|mobile)\b|\b(?:phone|cellphone|mobile)\b.{0,70}\bskeleton\b/i,
  },
];

// Curated seasonal facts supplement the generated AI_CONTEXT snapshot. Keep statuses
// and provenance explicit so player-reported leaks are never promoted to released units.
const SEASONAL_KNOWLEDGE_CONTEXT = `CURRENT SEASONAL KNOWLEDGE (checked 2026-12-04):
VISUAL LOOKUP — Pot Hotspot: skeletal figure / skeleton holding a phone; phone is embedded in its skull and shows a Wi-Fi symbol; it holds a second phone. This is the best match for the clue "a skeleton holding a phone".
VISUAL LOOKUP — Los Mobilis: duo featuring Los Hotspotsitos (mini skeleton with phone for a head, holding a phone) and Los Nooo My Hotspotsitos (mini burrito holding a phone). Use this when the clue describes a pair/duo or mentions a burrito as well as a skeleton.
CURRENT COMMUNITY-WIKI ENTRY (recent content; details may change) — Coco and Mallo: Secret; base income $15.5M/s; obtained from the 2026 Advent Calendar (stealing is also possible). Visual description: Coco is a hot-chocolate cup with a red-and-white straw; Mallo is a marshmallow with a green-and-red scarf and Santa hat. The page was updated 2026-12-03. The exact numbered calendar day is NOT stated on that page.
CALENDAR DAY CLAIM — The player reports that Coco and Mallo may be the Day 14 reward. Treat the exact Day 14 assignment as UNVERIFIED until an in-game reward screen or reliable dated source confirms it. A Day 14 date in a December 1-start calendar would be in the future as of 2026-12-04; do not present it as already claimed.
CALENDAR LENGTH — The 2025 calendar ran December 1–25. The 2026 calendar started December 1, but its full duration / 25-day length was not confirmed in the sources checked on 2026-12-04. Do not carry 2025's 25-day schedule over as a 2026 fact.
PLAYER-REPORTED LEAK — An unreleased elf-themed design resembling Bat-in-the-Box. Official name, rarity, income, release date and obtain method are unknown.
PLAYER-REPORTED LEAK — An unreleased duo design resembling a gingerbread character and a Christmas tree. Official name, rarity, income, release date and obtain method are unknown. Keep this separate from Coco and Mallo, whose current wiki description is hot chocolate + marshmallow.
BASE REPORT — The player reports two new base designs whose names have not been revealed. Record as player-reported; do not invent names. A December 2, 2026 guide separately reports one new base skin confirmed for the 2026 calendar, without naming it; it is not established whether that refers to one of the two reported designs.`;

export function getSeasonalKnowledgeContext(): string {
  return SEASONAL_KNOWLEDGE_CONTEXT;
}

function matchVisualClue(question: string): { unit: string; token: string; description: string; index: number } | null {
  const q = normalize(question);
  for (const clue of VISUAL_CLUES) {
    const match = clue.pattern.exec(q);
    if (match) return { unit: clue.unit, token: clue.token, description: clue.description, index: match.index };
  }
  return null;
}

function answerSeasonalKnowledge(question: string): string | null {
  const q = normalize(question);
  if (!q) return null;
  // Do not let a dated snapshot answer a genuinely live/latest-news request.
  if (/\b(today|tonight|right now|currently|live|latest|newest|breaking|this week)\b/.test(q)) return null;

  const asksAppearance = /\b(look like|looks like|appearance|visual|describe|resemble|resembles)\b/.test(q);
  const asksIncome = requestedFields(q).income || /\b(15 5m|15 5 million)\b/.test(q);
  const asksRarity = /\b(rarity|what rarity|which rarity|secret|og)\b/.test(q);
  const asksObtain = /\b(obtain|obtained|get|where|how do i get|source|calendar|day)\b/.test(q);

  const cocoMentioned = /\bcoco and mallo\b|\bcoco mallo\b|\bcoco\b.{0,20}\bmallo\b|\b15 5m\b.{0,40}\b(calendar|advent)\b/.test(q);
  if (cocoMentioned) {
    if (asksAppearance) return `Coco and Mallo: Coco resembles a hot-chocolate cup with a red-and-white straw; Mallo resembles a marshmallow wearing a green-and-red scarf and a Santa hat.`;
    if (/\b(day\s*14|14th day|fourteenth day)\b/.test(q)) {
      return `Coco and Mallo is a Secret Brainrot earning $15.5M/s and is listed as an Advent Calendar reward. The exact Day 14 assignment is not confirmed by the source checked; treat Day 14 as unverified.`;
    }
    if (asksIncome) return "Coco and Mallo — $15.5M/s base income.";
    if (asksRarity) return "Coco and Mallo — Secret.";
    if (asksObtain) return "Coco and Mallo is obtained from the 2026 Advent Calendar; the exact numbered day is unverified. Stealing is also possible.";
    return "Coco and Mallo — Secret · $15.5M/s · 2026 Advent Calendar reward. The wiki entry was updated December 3, 2026.";
  }

  const asksLeak = /\b(leak|leaked|leaks|unreleased|upcoming|new)\b/.test(q);
  const mentionsElfBat = /\b(elf|elf version|elf variant)\b/.test(q) && /\b(bat in the box|bat-in-the-box|bat box)\b/.test(q);
  if (mentionsElfBat && (asksLeak || asksAppearance || /\b(what|which|who|name)\b/.test(q))) {
    return "Player-reported leak: an unreleased elf-themed design resembling Bat-in-the-Box. Its official name, rarity, income, release date and obtain method are unconfirmed.";
  }

  const mentionsGingerTree = /\b(gingerbread|ginger bread)\b/.test(q) && /\b(christmas tree|xmas tree|tree)\b/.test(q);
  if (mentionsGingerTree && (asksLeak || asksAppearance || /\b(duo|what|which|name)\b/.test(q))) {
    return "Player-reported leak: an unnamed duo resembling a gingerbread character and a Christmas tree. It is not verified as Coco and Mallo; the current Coco and Mallo page describes a hot-chocolate cup and a marshmallow. No official name or stats are confirmed for this leaked duo.";
  }

  if (/\b(base|bases|base skin|base skins)\b/.test(q) && /\b(new|christmas|upcoming|leak|leaked|confirmed)\b/.test(q)) {
    return "Base information: your report describes two new base designs, with both names still unconfirmed. A December 2, 2026 guide also reports a new 2026 Advent Calendar base skin but does not name it. It is not established whether that skin overlaps with the two reported designs; do not invent names.";
  }

  if (/\b(calendar|advent calendar)\b/.test(q) && /\b(25 days|25 day|how many days|duration|day 14|14th day|fourteenth day|lasts|last)\b/.test(q)) {
    if (/\b(day 14|14th day|fourteenth day)\b/.test(q)) {
      return "The 2026 Advent Calendar started December 1. Coco and Mallo is documented as an Advent Calendar reward, but the exact Day 14 assignment is unverified. The 2025 calendar had a Day 14 login-streak reward, which was separate from its daily door reward.";
    }
    return "The 2025 Advent Calendar ran December 1–25. The 2026 calendar started December 1, but I do not have verified confirmation that its duration is exactly 25 days.";
  }

  if (/\b(new christmas brainrots?|christmas brainrots?|new advent calendar brainrots?)\b/.test(q)) {
    return "A documented 2026 Advent Calendar addition is Coco and Mallo (Secret, $15.5M/s). Two other designs in your report remain leaks: an elf-themed Bat-in-the-Box lookalike and an unnamed gingerbread-and-Christmas-tree duo. Do not treat those leaks as released Brainrots.";
  }

  if (/\b(new leaks?|any leaks?|what leaks?|christmas leaks?)\b/.test(q)) {
    return "Player-reported Christmas leaks: (1) an elf-themed Bat-in-the-Box lookalike, and (2) an unnamed duo resembling a gingerbread character and a Christmas tree. Names, stats, release dates and obtain methods are unconfirmed.";
  }

  return null;
}

const MONTHS: Record<string, string> = {
  jan: "january", january: "january", feb: "february", february: "february",
  mar: "march", march: "march", apr: "april", april: "april", may: "may",
  jun: "june", june: "june", jul: "july", july: "july", aug: "august", august: "august",
  sep: "september", sept: "september", september: "september", oct: "october", october: "october",
  nov: "november", november: "november", dec: "december", december: "december",
};

function getMonthYear(value: unknown): { month: string; year: string | null; day: number | null } | null {
  if (typeof value !== "string") return null;
  const words = normalize(value).split(" ");
  const monthIndex = words.findIndex((word) => MONTHS[word]);
  if (monthIndex < 0) return null;
  const monthToken = words[monthIndex]!;
  const year = words.find((word) => /^20\d{2}$/.test(word)) ?? null;
  const dayToken = words.slice(monthIndex + 1).find((word) => /^\d{1,2}$/.test(word) && Number(word) >= 1 && Number(word) <= 31);
  const day = dayToken ? Number(dayToken) : null;
  return { month: MONTHS[monthToken]!, year, day };
}

function answerReleaseQuestion(question: string): string | null {
  const q = normalize(question);
  const asksRelease = /\b(came out|come out|released|release|added|introduced|debuted|debut)\b/.test(q)
    && /\b(brainrots?|units?|characters?)\b/.test(q);
  if (!asksRelease) return null;

  const updateNumber = q.match(/\b(?:update|u)\s*(\d{1,3}(?:\.\d+)?)\b/);
  if (updateNumber) {
    const number = Number(updateNumber[1]);
    const update = UPDATES.find((item) => Number(item.n) === number);
    if (!update) return null;
    const items = Array.isArray(update.items)
      ? update.items.filter((item: unknown) => typeof item === "string" && item.trim())
      : [];
    const detail = items.length ? items.join("; ") : update.title;
    return `Update ${update.n} (${update.date}) included: ${detail}.`;
  }

  const requestedDate = getMonthYear(q);
  if (!requestedDate) return null;
  const matches = UNITS.filter((unit) => {
    const added = getMonthYear(unit[5]);
    return Boolean(added && added.month === requestedDate.month
      && (!requestedDate.year || !added.year || added.year === requestedDate.year)
      && (requestedDate.day === null || added.day === requestedDate.day));
  });
  const seasonalMatches = requestedDate.month === "december" && (!requestedDate.year || requestedDate.year === "2026") && requestedDate.day === null
    ? ["Coco and Mallo (Advent Calendar addition; exact release day not established)"]
    : [];
  if (!matches.length && !seasonalMatches.length) return null;
  const monthLabel = requestedDate.month[0]!.toUpperCase() + requestedDate.month.slice(1);
  const dayLabel = requestedDate.day === null ? "" : ` ${requestedDate.day}`;
  const yearLabel = requestedDate.year ? ` ${requestedDate.year}` : "";
  const names = [...matches.map((unit) => unit[0]), ...seasonalMatches];
  return `Brainrots with a ${monthLabel}${dayLabel}${yearLabel} added date in the local roster or seasonal tracker (${names.length}): ${names.join(", ")}. Exact day is not established for seasonal-only records.`;
}

function formatDrop(drop: DropRecord): string {
  const details = [drop.rarity, drop.income, drop.chance ? `${drop.chance} chance` : (typeof drop.chancePct === "number" ? `${drop.chancePct}% chance` : undefined)]
    .filter((value): value is string => typeof value === "string" && value.length > 0);
  return details.length ? `${drop.name} (${details.join(" · ")})` : drop.name;
}

function answerFromLuckyBlocks(question: string): string | null {
  const q = normalize(question);
  const asksDropList = /\b(what|which|list|show|name)\b/.test(q)
    && /\b(lucky block|lucky blocks|block drops?|come out of|comes out of|drop from|drops from|inside the block)\b/.test(q);
  const asksReverse = /\b(which|what)\b/.test(q)
    && /\b(lucky block|lucky blocks|block)\b/.test(q)
    && /\b(from|contains|come from|comes from|drop|drops|found in)\b/.test(q);

  const namedTable = DROP_TABLES
    .map((table) => {
      const labelWords = normalize(table.label).split(" ").filter((word) => word !== "lucky");
      const matched = labelWords.length > 0 && labelWords.every((word) => q.includes(word));
      return { table, matched, length: labelWords.join(" ").length };
    })
    .filter((entry) => entry.matched)
    .sort((a, b) => b.length - a.length)[0]?.table;

  if (asksDropList && namedTable) {
    if (!namedTable.drops.length) return null;
    return `${namedTable.label}: ${namedTable.drops.map(formatDrop).join(", ")}.`;
  }

  if (asksReverse) {
    const unit = findUnit(question);
    if (!unit) return null;
    const tables = DROP_TABLES.filter((table) => table.drops.some((drop) => normalize(drop.name) === normalize(unit[0])));
    if (!tables.length) return null;
    return `${unit[0]} is listed in: ${tables.map((table) => table.label).join(", ")}.`;
  }
  return null;
}

function isAppearanceQuestion(question: string): boolean {
  const q = normalize(question);
  return /\b(look like|looks like|looking like|appearance|visual description|describe .* visually|what .* look|how .* looks?|what does .* resemble|what .* resembles?)\b/.test(q)
    || matchVisualClue(question) !== null;
}

function answerAppearanceQuestion(question: string): string | null {
  if (!isAppearanceQuestion(question)) return null;
  const seasonal = answerSeasonalKnowledge(question);
  if (seasonal && /Coco and Mallo:/.test(seasonal)) return seasonal;
  const clue = matchVisualClue(question);
  if (clue) return `${clue.unit}: ${clue.description}`;
  const units = findAllUnits(question, UNITS);
  const unit = units[0] ?? findUnit(question);
  if (!unit) return null;
  const visual = VISUAL_BY_UNIT.get(normalize(unit[0]));
  return visual ? `${unit[0]}: ${visual}` : null;
}

// The app persona is Sammy. The supplied AI context reports a 2002 birth year;
// the day is listed as Feb 24 in one source and Feb 25 in another. That one-day
// disagreement does not affect the age on ordinary dates, including Dec 4, 2026.
function getSammyAgeToken(now = new Date()): string {
  const birthYear = 2002;
  const reportedBirthMonthIndex = 1; // February (zero-based)
  const reportedBirthDay = 24; // another source reports Feb 25
  let age = now.getFullYear() - birthYear;
  const birthdayNotReached = now.getMonth() < reportedBirthMonthIndex
    || (now.getMonth() === reportedBirthMonthIndex && now.getDate() < reportedBirthDay);
  if (birthdayNotReached) age -= 1;
  return String(age);
}

function extractConcatenatedFacts(question: string): string | null {
  const q = normalize(question)
    .replace(/\bfav kid of tacos?\b/g, "fav kind of tacos")
    .replace(/\bfav kind tacos?\b/g, "fav kind of tacos");
  const facts: { index: number; value: string }[] = [];
  const patterns: { regex: RegExp; value: string }[] = [
    { regex: /\b(?:my name|who am i|what is my name|what s my name)\b/g, value: "sammy" },
    // Include age as its own segment. Previously it was silently skipped, turning
    // "my name, age and favourite Brainrot" into the incomplete "sammymeowl".
    { regex: /\b(?:my age|age|how old am i|what age am i|what is my age|what s my age|how old are you|how old is sammy|sammy age|sammy s age)\b/g, value: getSammyAgeToken() },
    { regex: /\b(?:fav|favorite|favourite)\s+(?:(?:kind|kid|type|style)\s+(?:of\s+)?)?tacos?\b/g, value: "carneasada" },
    { regex: /\b(?:fav|favorite|favourite)\s+(?:brainrot|unit)\b/g, value: "meowl" },
    { regex: /\b(?:fav|favorite|favourite)\s+mutation\b/g, value: "yinyang" },
    { regex: /\b(?:my\s+)?(?:cat|cats|pet)(?:\s+name)?\b/g, value: "nova" },
  ];
  for (const { regex, value } of patterns) {
    for (const match of q.matchAll(regex)) facts.push({ index: match.index ?? 0, value });
  }

  // A visual description is a valid clue segment in an answer chain. This fixes
  // questions such as: "what brainrot looks like a skeleton holding a phone plus my name".
  const visualClue = matchVisualClue(q);
  if (visualClue) facts.push({ index: visualClue.index, value: visualClue.token });

  if (facts.length < 2) return null;
  facts.sort((a, b) => a.index - b.index);
  return facts.map((fact) => fact.value).join("");
}

/** True only for multi-fact clue chains that must be returned as one concatenated word. */
export function isConcatenatedAnswerQuestion(question: string): boolean {
  return extractConcatenatedFacts(question) !== null
    || /\b(riddle|puzzle|decode|decipher|brain teaser)\b/i.test(question);
}

export function isAppearanceQuestionForAi(question: string): boolean {
  return isAppearanceQuestion(question);
}

const RULES: Rule[] = [
  { test: /\b(?:my name|who am i|what is my name|what s my name)\b/i, answer: () => "Sammy" },
  { test: /\b(?:my age|how old am i|what age am i|what is my age|what s my age|how old are you|how old is sammy|sammy age|sammy s age)\b/i, answer: () => `${getSammyAgeToken()} (calculated from Sammy's reported 2002 birth year; the exact birthday day differs between sources)` },
  { test: /\b(best|strongest|highest|top)\b.*\b(obtainable|obtain|available)\b.*\bog\b|\bog\b.*\b(best|strongest|highest|top)\b.*\b(obtainable|obtain|available)\b/i, answer: bestObtainableOGAnswer },
  { test: /\b(?:what is|what's|tell me)\b.*\b(?:my )?(?:favorite|favourite|fav)\s+(?:brainrot|unit)\b|\bmy (?:favorite|favourite|fav)\s+(?:brainrot|unit)\b/i, answer: () => "Meowl" },
  { test: /\b(?:what is|what's|tell me)\b.*\b(?:my )?(?:favorite|favourite|fav)\s+mutation\b|\bmy (?:favorite|favourite|fav)\s+mutation\b/i, answer: () => "Yin Yang" },
  { test: /\b(?:fav|favorite|favourite)\s+(?:(?:kind|kid|type|style)\s+(?:of\s+)?)?tacos?\b/i, answer: () => "carne asada" },
  { test: /\bcannelloni\b|hydra dragon/, answer: () => "Hydra Dragon Cannelloni — Secret — $300M/s" },
  { test: /\b(?:what is|what's|name|who is|which is)\b.*\b(?:my )?(?:cat|cats|pet)(?:'s)?\b|\b(?:my )?(?:cat|cats|pet)(?:'s)?\b.*\b(?:name|called|is it)\b/i, answer: () => "Nova" },
  { test: /\b(?:username|handle)\b|\bwho is sammy\b/i, answer: () => "Sammy" },
  { test: /\bwho (?:made|created|developed)\b.*\bgame\b/, answer: () => "Sammy" },
  { test: /\bstudio\b|\bcompany\b/, answer: () => "Do Big Studios" },
  { test: /\bgroup\b/, answer: () => GAME.groupName },
  { test: /\b(?:who is|who's|name|who created|who owns)\b.*\b(?:owner|creator|founder|developer)\b|\b(?:owner|creator|founder|developer)\b.*\b(?:who|name)\b/i, answer: () => "Sammy" },
  { test: /\brelease date\b|\bwhen was .* released\b|\bwhen did .* release\b|\bwhen did .* come out\b/, answer: () => GAME.released },
  { test: /\btaco tuesday\b|\badmin abuse\b.*\b(schedule|time|when|day|start)\b|\b(schedule|time|when|day|start)\b.*\badmin abuse\b/i, answer: () => "Saturdays after the update, and Tuesdays at 6 PM ET (Taco Tuesday)" },
  { test: /\b(newest|latest|last|recent|current) update\b|\bupdate (is )?(out|now)\b/, answer: () => `Update ${latest.n}: ${latest.title} (${latest.date})` },
  { test: /\b(next|upcoming) update\b|\bwhen.*\bupdates?\b|\bupdate (time|day)\b/, answer: () => "Every Saturday at 3 PM ET" },
  { test: /\bactive codes?\b|\bany codes?\b|\bgame codes?\b/, answer: () => `Active codes:\n${codes || "None are confirmed active."}` },
  { test: /\b(player record|record for most players|most players ever|peak player count|concurrent players)\b/, answer: () => "25868678 players (Oct 11, 2025)" },
  { test: /\b(platforms?|console|xbox|playstation|ps5|mobile|phone)\b/, answer: () => "PC, Mac, mobile, PlayStation and Xbox" },
  { test: /\bhacker elephants?\b.*\b(exist|exists|confirmed|count|how many)\b|\b(exist|exists|confirmed|count|how many)\b.*\bhacker elephants?\b/, answer: () => "1" },
  { test: /\bhacker\b.*\bmutation\b|\bmutation\b.*\bhacker\b/, answer: () => "15x" },
  { test: /\b(best|highest|strongest|top) mutation\b/, answer: () => "Hacker (15×, reported)" },
  { test: /\b(best|highest|rarest|top) rarity\b/, answer: () => "OG" },
];

/** Fast deterministic lookup. Results (including misses) are cached per server process. */
export function quickAnswer(question: string): string | null {
  const key = normalize(question);
  if (!key) return null;
  const cached = lruGet(quickAnswerCache, key);
  if (cached !== undefined || quickAnswerCache.has(key)) return cached ?? null;
  const answer = computeQuickAnswer(question);
  lruSet(quickAnswerCache, key, answer, QUICK_ANSWER_CACHE_LIMIT);
  return answer;
}

/** Exposed for tests and data-refresh hooks; normal requests never need to call this. */
export function clearQuickAnswerCaches(): void {
  quickAnswerCache.clear();
  unitMatchCache.clear();
}

export function shouldDelegateToAi(question: string): boolean {
  const q = normalize(question);
  if (!q || NEEDS_WEB.test(q)) return false;
  // Fully recognized clue chains are deterministic and should never wait for Gemini.
  if (extractConcatenatedFacts(question)) return false;
  // Appearance questions use verified visual metadata locally when available; otherwise
  // they need descriptive-source retrieval rather than a guessed one-word answer.
  if (isAppearanceQuestion(question) && answerAppearanceQuestion(question) === null) return true;
  // Month/year and update-number release questions are served from the local update roster.
  if (/\b(came out|come out|released|release|added|introduced|debuted|debut)\b/.test(q)
      && /\b(brainrots?|units?|characters?)\b/.test(q)
      && answerReleaseQuestion(question) === null) return true;

  const intentPatterns = [
    /\bmy name\b|\bwho am i\b|\busername\b|\bhandle\b/,
    /\bactive codes?\b|\bany codes?\b|\bgame codes?\b/,
    /\b(best|strongest|highest|top)\b.*\b(og|secret)\b|\b(og|secret)\b.*\b(best|strongest|highest|top)\b/i,
    /\b(income|earn|earning|per second|rarity|exists?|existence|how many|count|quantity|stock|money|cash)\b/i,
    /\b(cat|cats|pet)\b/,
    /\b(favorite|favourite|fav)\b/,
    /\b(owner|creator|founder|developer)\b/,
    /\b(favorite|favourite|fav)\b.*\b(taco|food|meal)\b/,
    /\breskin\b/,
  ];

  // Compound / multi-intent questions still reach the model. A straightforward
  // request for one field across a few named units is deterministic and stays local.
  if (intentPatterns.filter((pattern) => pattern.test(q)).length >= 2) return true;
  const mentionedUnits = findAllUnits(question, UNITS);
  if (mentionedUnits.length > 1) {
    const fields = requestedFields(q);
    const asksComparison = /\b(compare|versus|\bvs\b|better|worth|strategy|recommend|trade)\b/.test(q);
    const simpleMultiStat = (fields.income || fields.rarity || fields.exists) && !asksComparison && mentionedUnits.length <= 10;
    if (!simpleMultiStat) return true;
  }
  if (/\b(riddle|riddles|puzzle|puzzles|decode|decipher|brain teaser)\b/i.test(q)) return true;
  if (hasSpecificSource(q) && RANKING_WORDS.test(q) && !secretLuckyBlockAnswer(q)) return true;

  // Single Sammy fact lookups and deterministic catalogue answers stay instant.
  if (getSammyPersonalFactsAnswer(question)) return false;
  if (quickAnswer(question) !== null) return false;

  const hasMutation = findRequestedMutation(q) !== null;
  const hasUnit = mentionedUnits.length > 0;
  const hasNumberClue = /\b(?:and|plus|then)\s+\d+\b/.test(q);
  return hasMutation && hasUnit && hasNumberClue;
}

export function getQuestionDataContext(question: string): string {
  const verifiedAnswer = quickAnswer(question);
  if (!verifiedAnswer) return "";
  return `\nVERIFIED LOCAL GAME DATA FOR THIS QUESTION:\n${verifiedAnswer}\n\nThese values were calculated using the existing local game database.\nUse them as authoritative facts.\nNever replace a mutation-specific existence count with a base existence count.\nNever invent missing values.\n`;
}

function computeQuickAnswer(question: string): string | null {
  const concatenatedFacts = extractConcatenatedFacts(question);
  if (concatenatedFacts) return concatenatedFacts;
  // Specific curated seasonal/leak records are answerable locally even when the
  // question contains words such as "leak" or "currently" that otherwise force web.
  const seasonalAnswer = answerSeasonalKnowledge(question);
  if (seasonalAnswer) return seasonalAnswer;
  const releaseAnswer = answerReleaseQuestion(question);
  if (releaseAnswer) return releaseAnswer;
  const luckyBlockAnswer = answerFromLuckyBlocks(question);
  if (luckyBlockAnswer) return luckyBlockAnswer;
  const visualAnswer = answerAppearanceQuestion(question);
  if (visualAnswer) return visualAnswer;

  const confirmed = confirmedBrainrotAnswer(question);
  if (confirmed) return confirmed;
  const q = normalize(question);
  if (/\b(?:my name|who am i|what is my name|what s my name)\b/.test(q)) return "Sammy";
  const personalAnswer = getSammyPersonalFactsAnswer(question);
  if (!q || NEEDS_WEB.test(q)) return null;
  if (/\bhacker elephants?\b.*\b(exist|exists|confirmed|count|how many)\b|\b(exist|exists|confirmed|count|how many)\b.*\bhacker elephants?\b/.test(q)) return "1";
  const answers: string[] = [];
  if (personalAnswer) answers.push(personalAnswer);
  const secretBlockRankingAnswer = secretLuckyBlockAnswer(q);
  if (secretBlockRankingAnswer) answers.push(secretBlockRankingAnswer);

  // Check obtain methods & recipes
  const asksObtain = /\b(how (?:do|to) (?:i )?(?:get|obtain|find|catch)|where (?:do|to) (?:i )?(?:get|find)|obtain method|how is .* obtained)\b/.test(q);
  const asksRecipe = /\b(recipe|ingredients?|how (?:do|to) (?:i )?(?:make|craft)|what.*(?:make|craft|combine))\b/.test(q);

  // Bros recipes
  const bro = DB.bros.find((b) => q.includes(normalize(b.name)));
  if (bro && asksRecipe) {
    answers.push(bro.recipe);
  } else if (bro && asksObtain) {
    answers.push(`${bro.name}: ${bro.recipe} (Bros Machine).`);
  }

  // Ritual recipes
  const ritual = DB.rituals.find((r) => q.includes(normalize(r.name)) || q.includes(normalize(r.result)));
  if (ritual && (asksRecipe || asksObtain)) {
    answers.push(`${ritual.name}: ${ritual.recipe} → ${ritual.result}.`);
  }

  // Grail obtain methods
  if (asksObtain) {
    const grail = DB.grails.find((g) => q.includes(normalize(g.name)));
    if (grail) {
      answers.push(`${grail.name}: ${grail.obtain}.`);
    }
  }

  const catalogAnswer = (bro && (asksRecipe || asksObtain)) || (ritual && (asksRecipe || asksObtain)) ? null : answerFromCatalog(question);
  if (catalogAnswer) answers.push(catalogAnswer);

  const updatesAnswer = answerFromUpdates(question);
  if (updatesAnswer) answers.push(updatesAnswer);
  const asksBestOG = RANKING_WORDS.test(q) && /\bog\b/.test(q) && /\b(obtainable|obtain|available)\b/.test(q);
  for (const rule of RULES) {
    if (!rule.test.test(q)) continue;
    if ((asksBestOG || hasSpecificSource(q)) && rule.answer === bestObtainableOGAnswer) continue;
    const answer = rule.answer();
    if (personalAnswer && personalAnswer.toLowerCase().includes(answer.toLowerCase())) continue;
    if (!answers.includes(answer)) answers.push(answer);
  }
  return answers.length ? [...new Set(answers)].join("\n") : null;
}
