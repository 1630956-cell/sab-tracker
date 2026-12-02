import { createServerFn } from "@tanstack/react-start";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { GAME } from "./game-data";
import { BRAINROT_DB } from "./brainrot-db";
import { retrieveAiContext } from "./ai-retrieval";
import { quickAnswer, shouldDelegateToAi, getQuestionDataContext } from "./quick-answers";
import { guard, isOffensive, RepeatTracker } from "./abuse-guard";
import { getSammyPersonalFactsContext } from "./sammy-personal-facts";
import { chooseKnowledgeMatch, normalizeKnowledgeText } from "./knowledge-matching";
import { getTrustedClientKey } from "./trusted-client";
import { canUseSharedAnswerStores, isUsableAiAnswer, needsFreshInformation } from "./answer-policy";
import { formatAnswer } from "./answer-format";

const tracker = new RepeatTracker();
const answerCache = new Map<string, { text: string; expiresAt: number }>();
let supabaseCacheClient: SupabaseClient | null | undefined;
let curatedKnowledgeCache: { rows: { question_key: string; answer: string; expires_at: string | null }[]; expiresAt: number } | null = null;
const correctionSubmissions = new Map<string, number>();

function getSupabaseCacheClient(): SupabaseClient | null {
  if (supabaseCacheClient !== undefined) return supabaseCacheClient;

  const url = process.env["SUPABASE_URL"] ?? process.env["NEXT_PUBLIC_SUPABASE_URL"];
  // Keep service/secret keys on the server only. Never use an anon key for writes.
  const key = process.env["SUPABASE_SECRET_KEY"] ?? process.env["SUPABASE_SERVICE_ROLE_KEY"];
  if (!url || !key) {
    supabaseCacheClient = null;
    return null;
  }

  try {
    supabaseCacheClient = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    });
  } catch {
    supabaseCacheClient = null;
  }
  return supabaseCacheClient;
}

function normalizeCacheKey(prompt: string): string {
  return `readable-v2:${normalizeKnowledgeText(prompt).slice(0, 2000)}`;
}

function getMemoryCachedAnswer(prompt: string): string | null {
  const key = normalizeCacheKey(prompt);
  const entry = answerCache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    answerCache.delete(key);
    return null;
  }
  return entry.text;
}

function saveMemoryCachedAnswer(prompt: string, text: string): void {
  const key = normalizeCacheKey(prompt);
  if (answerCache.size >= 500) {
    const oldest = answerCache.keys().next().value;
    if (oldest) answerCache.delete(oldest);
  }
  answerCache.set(key, { text, expiresAt: Date.now() + 24 * 60 * 60 * 1000 });
}

async function getCuratedDatabaseAnswer(prompt: string): Promise<string | null> {
  const client = getSupabaseCacheClient();
  if (!client) return null;
  try {
    const now = Date.now();
    if (!curatedKnowledgeCache || curatedKnowledgeCache.expiresAt <= now) {
      const { data, error } = await client
        .from("sammy_knowledge")
        .select("question_key, answer, expires_at")
        .eq("verified", true)
        .order("updated_at", { ascending: false })
        .limit(1000);
      if (error || !Array.isArray(data)) return null;
      curatedKnowledgeCache = {
        rows: data.filter((row) => typeof row.answer === "string" && row.answer.trim()),
        expiresAt: now + 60_000,
      };
    }
    const current = curatedKnowledgeCache.rows.filter((row) =>
      !row.expires_at || (Number.isFinite(Date.parse(row.expires_at)) && Date.parse(row.expires_at) > now)
    );
    return chooseKnowledgeMatch(prompt, current)?.answer ?? null;
  } catch {
    return null;
  }
}

async function getCachedAnswer(prompt: string): Promise<string | null> {
  const memoryAnswer = getMemoryCachedAnswer(prompt);
  if (memoryAnswer) return memoryAnswer;

  const client = getSupabaseCacheClient();
  if (!client) return null;

  try {
    const { data, error } = await client
      .from("answer_cache")
      .select("answer, expires_at")
      .eq("prompt", normalizeCacheKey(prompt))
      .gt("expires_at", new Date().toISOString())
      .maybeSingle();
    if (error || typeof data?.answer !== "string" || !data.answer.trim()) return null;
    saveMemoryCachedAnswer(prompt, data.answer);
    return data.answer;
  } catch {
    // Supabase is an optional enhancement; AI can still work without it.
    return null;
  }
}

async function saveCachedAnswer(prompt: string, text: string): Promise<void> {
  const key = normalizeCacheKey(prompt);
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
  saveMemoryCachedAnswer(prompt, text);

  const client = getSupabaseCacheClient();
  if (!client) return;

  try {
    await client.from("answer_cache").upsert(
      { prompt: key, answer: text, expires_at: expiresAt },
      { onConflict: "prompt" },
    );
  } catch {
    // Keep the in-memory answer even if persistent storage is temporarily unavailable.
  }
}

function cleanAiAnswer(prompt: string, text: string): string {
  return formatAnswer(prompt, text);
}

/** Stores a correction as an unverified suggestion; only an administrator verifies it in Supabase. */
export const submitAnswerCorrection = createServerFn({ method: "POST" })
  .inputValidator((d: { question: string; suggestedAnswer: string }) => ({
    question: typeof d?.question === "string" ? d.question.trim().slice(0, 1000) : "",
    suggestedAnswer: typeof d?.suggestedAnswer === "string" ? d.suggestedAnswer.trim().slice(0, 2000) : "",
  }))
  .handler(async ({ data }) => {
    if (data.question.length < 4 || data.suggestedAnswer.length < 2) {
      return { ok: false, error: "Please provide both the question and a corrected answer." };
    }
    if (isOffensive(data.question) || isOffensive(data.suggestedAnswer)) {
      return { ok: false, error: "That correction cannot be submitted." };
    }
    const submissionKey = `${normalizeKnowledgeText(data.question)}|${normalizeKnowledgeText(data.suggestedAnswer)}`;
    const now = Date.now();
    for (const [key, time] of correctionSubmissions) if (now - time > 60 * 60 * 1000) correctionSubmissions.delete(key);
    if (correctionSubmissions.has(submissionKey)) {
      return { ok: false, error: "That correction was already submitted recently." };
    }
    if (correctionSubmissions.size >= 500) correctionSubmissions.clear();
    const client = getSupabaseCacheClient();
    if (!client) return { ok: false, error: "Correction storage is not configured yet." };
    try {
      const { error } = await client.from("sammy_knowledge_suggestions").insert({
        question: data.question,
        suggested_answer: data.suggestedAnswer,
        status: "pending",
      });
      if (error) return { ok: false, error: "Couldn't save that correction. Please try again." };
      correctionSubmissions.set(submissionKey, now);
      return { ok: true, error: null };
    } catch {
      return { ok: false, error: "Couldn't save that correction. Please try again." };
    }
  });

export const getLiveStats = createServerFn({ method: "GET" }).handler(async () => {
  try {
    const r = await fetch(`https://games.roblox.com/v1/games?universeIds=${GAME.universeId}`, { signal: AbortSignal.timeout(12_000) });
    if (!r.ok) return { error: `Roblox returned ${r.status}`, playing: null, visits: null, favorites: null, updated: null };
    const j = (await r.json()) as { data?: { playing: number; visits: number; favoritedCount: number; updated: string }[] };
    const g = j.data?.[0];
    return { error: null, playing: g?.playing ?? null, visits: g?.visits ?? null, favorites: g?.favoritedCount ?? null, updated: g?.updated ?? null };
  } catch {
    return { error: "Could not reach Roblox", playing: null, visits: null, favorites: null, updated: null };
  }
});

/** Ask the built-in AI (Gemini via Lovable AI Gateway) with lightning-fast latency. */
export const askGemini = createServerFn({ method: "POST" })
  .inputValidator((d: { prompt: string; history?: { role: "user" | "assistant"; content: string }[] }) => {
    const prompt = typeof d?.prompt === "string" ? d.prompt.trim().slice(0, 2000) : "";
    const history = Array.isArray(d?.history)
      ? d.history.slice(-6).filter((item) =>
          (item?.role === "user" || item?.role === "assistant") &&
          typeof item.content === "string" && item.content.trim()
        ).map((item) => ({ role: item.role, content: item.content.trim().slice(0, 800) }))
      : [];
    return { prompt, history };
  })
  .handler(async ({ data }) => {
    if (!data.prompt) return { text: null, error: "Please enter a question first." };
    let who = "";
    try {
      const { getRequestHeader } = await import("@tanstack/react-start/server");
      // Prefer the platform-provided client IP. Forwarded headers can be spoofed
      // when the app is not behind a trusted proxy.
      const edgeIp = getRequestHeader("cf-connecting-ip");
      // Set TRUST_CLOUDFLARE_PROXY=true only when Cloudflare is the trusted,
      // non-bypassable proxy in front of this app.
      who = getTrustedClientKey(edgeIp, process.env["TRUST_CLOUDFLARE_PROXY"] === "true") ?? "";
    } catch { /* no request context */ }

// Apply content checks before serving any saved answer.
if (who) {
  const refused = guard(data.prompt, tracker, who);
  if (refused) return { text: refused, error: null };
} else if (isOffensive(data.prompt)) {
  return { text: "Can't help you with that.", error: null };
}

// Follow-up questions depend on conversation context. Never answer them from
// a global Q&A alias or shared cache, which could mix different users' topics.
const hasHistory = data.history.length > 0;
const needsSearch = needsFreshInformation(data.prompt);
if (canUseSharedAnswerStores(hasHistory, needsSearch)) {
  const curatedAnswer = await getCuratedDatabaseAnswer(data.prompt);
   if (curatedAnswer) return { text: formatAnswer(data.prompt, curatedAnswer), error: null };

  // Prefer deterministic local game/personal data over generated AI or cached answers.
  if (!shouldDelegateToAi(data.prompt)) {
    const quick = quickAnswer(data.prompt);
    if (quick) return { text: formatAnswer(data.prompt, quick), error: null };
  }

  const cached = await getCachedAnswer(data.prompt);
   if (cached) return { text: formatAnswer(data.prompt, cached), error: null };
}
    const key = process.env["LOVABLE_API_KEY"];
    if (!key) return { text: null, error: "AI is not set up for this app yet." };

    // Search live sources for time-sensitive questions; never reuse a stale cache for these.
    const r = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      signal: AbortSignal.timeout(30_000),
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}`, "X-Lovable-AI-SDK": "fetch" },
      body: JSON.stringify({
        model: "google/gemini-3.8-flash",
        stream: false,
        reasoning_effort: "low",
        ...(needsSearch ? { tools: [{ type: "google_search" }] } : {}),
        messages: [
          {
            role: "system",
            conten        messages: [
          {
            role: "system",
            content: `You are the expert AI for the Roblox game "Steal a Brainrot" (created by SpyderSammy / Do Big Studios).

STRICT OUTPUT FORMAT:
- Return ONLY 1 SINGLE LOWERCASE WORD with NO spaces, NO punctuation, and NO sentences.
- Never output bullet points, labels, or conversational intros.
- Examples of valid responses: "celestialpegasus", "sammynovacarneasada", "strawberryelephant", "none".

ANTI-HALLUCINATION & TRUTH RULES:
- You may ONLY name brainrots that exist in the verified database below.
- If a brainrot matching the requested trait/theme does not exist in the specified container, output "none".
- NEVER invent, translate, or fabricate Brainrots (never make up names like "casitabicicletita").
- If the user wrote a typo (e.g. "house" instead of "horse" for Pegasus in Secret Lucky Block), output the intended unit name: "celestialpegasus".

CONTAINER DROPS (AUTHORITATIVE):
- Secret Lucky Block: ${BRAINROT_DB.secretLuckyBlock.map((d) => `${d.name} (${d.income})`).join(", ")}
- Bros Machine: Bird Bros, Timmy Bros, Noobini Bros, Spinny Bros, Tang Bros, Nacho Bros, Tic Bros, Scorpi Bros, Machine Bros, Sammyni Bros, Cabin Bros, Scary Bros, Dragon Cannelloni, Strawberry Elephant
- Top OGs: Spyder Elephant ($1B/s), Strawberry Elephant ($750M/s), Meowl ($600M/s), Headless Horseman ($550M/s), John Pork ($500M/s), Skibidi Toilet ($450M/s)

CREATOR & LORE FACTS:
${getSammyPersonalFactsContext()}

REFERENCE DATA:
${retrieveAiContext(data.prompt)}
${getQuestionDataContext(data.prompt)}`,
          },
          ...(hasHistory
            ? [{ role: "user" as const, content: `Prior conversation:\n${data.history.map((item) => `${item.role === "assistant" ? "Sammy" : "User"}: ${item.content}`).join("\n")}\nCurrent question: ${data.prompt}` }]
            : [{ role: "user" as const, content: data.prompt }]),
        ],

        ],
      }),
    }).catch(() => null);

    if (!r) return { text: null, error: "The AI service did not respond in time. Please try again." };

    if (!r.ok) {
      if (r.status === 402) return { text: null, error: "Out of AI credits for now — try again after credits reset." };
      if (r.status === 429) return { text: null, error: "Too many questions right now — wait a moment and try again." };
      return { text: null, error: `The AI service had a problem (${r.status}). Please try again later.` };
    }

    let json: { choices?: { message?: { content?: unknown } }[] };
    try {
      json = (await r.json()) as typeof json;
    } catch {
      return { text: null, error: "The AI service returned an unreadable response. Please try again." };
    }
    const content = json.choices?.[0]?.message?.content;
    if (typeof content !== "string" || !content.trim()) {
      return { text: null, error: "The AI service returned an empty answer. Please try again." };
    }
    const final = cleanAiAnswer(data.prompt, content);
    if (!final || !isUsableAiAnswer(data.prompt, content)) {
      return { text: null, error: "Sammy couldn't form a clear answer. Please rephrase the question and try again." };
    }
    // Contextual answers are user-specific and must never enter the shared cache.
    if (canUseSharedAnswerStores(hasHistory, needsSearch)) await saveCachedAnswer(data.prompt, final);
    return { text: final, error: null };
  });
