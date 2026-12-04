export const SAB_WIKI_API_URL = "https://stealabrainrot.fandom.com/api.php";
export const SAB_WIKI_PAGE_TITLES = [
  "Brainrots",
  "Update Log",
  "Lucky Blocks",
  "Mutations",
  "Traits",
  "Codes",
  "Bros Machine",
] as const;

export type SabWikiPage = {
  title: string;
  url: string;
  revision_id: number;
  wiki_timestamp: string;
  content: string;
  synced_at?: string;
};

export type SabWikiKnowledge = {
  context: string;
  /** Changes whenever any source page changes, invalidating generated answer cache keys. */
  version: string;
};

type MediaWikiPage = {
  title?: string;
  fullurl?: string;
  missing?: boolean;
  revisions?: {
    revid?: number;
    timestamp?: string;
    slots?: { main?: { content?: string } };
  }[];
};

type MediaWikiResponse = {
  query?: { pages?: MediaWikiPage[] };
};

const STOP_WORDS = new Set([
  "what", "is", "are", "the", "a", "an", "how", "do", "does", "did",
  "can", "i", "you", "it", "its", "to", "of", "in", "on", "for", "and",
  "or", "with", "my", "me", "tell", "about", "which", "who", "when", "where",
  "from", "get", "got", "have", "has", "was", "were", "be", "this", "that",
]);

let wikiCache: { rows: SabWikiPage[]; expiresAt: number } | null = null;

function normalize(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
}

function termsFor(value: string): Set<string> {
  return new Set(normalize(value).split(" ").filter((term) => term.length > 1 && !STOP_WORDS.has(term)));
}

/** Convert the wiki's source markup into compact, searchable reference text without executing any page content. */
export function wikiMarkupToText(markup: string): string {
  return markup
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<ref\b[^>]*>[\s\S]*?<\/ref>/gi, " ")
    .replace(/<ref\b[^>]*\/>/gi, " ")
    .replace(/\[\[(?:File|Image|Category):[^\]]*\]\]/gi, " ")
    .replace(/\[\[[^\]|]+\|([^\]]+)\]\]/g, "$1")
    .replace(/\[\[([^\]]+)\]\]/g, "$1")
    .replace(/\[https?:\/\/[^\s\]]+\s+([^\]]+)\]/g, "$1")
    .replace(/<[^>]+>/g, " ")
    .replace(/\{\{|\}\}/g, " ")
    .replace(/^\s*\{\|.*$/gm, " ")
    .replace(/^\s*\|\}.*$/gm, " ")
    .replace(/^\s*\|-.*$/gm, "\n")
    .replace(/'{2,5}/g, "")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .split("\n")
    .map((line) => line
      .replace(/^\s*[!|:+]+/, "")
      .replace(/\|\||!!/g, " · ")
      .replace(/\|/g, " · ")
      .replace(/[ \t]+/g, " ")
      .replace(/\s+·\s+(?=·)/g, "")
      .trim())
    .filter((line) => line.length > 1)
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function parseSabWikiResponse(payload: unknown): SabWikiPage[] {
  const response = payload as MediaWikiResponse;
  if (!response || !Array.isArray(response.query?.pages)) throw new Error("SAB Wiki returned an invalid page list.");

  return response.query.pages.flatMap((page) => {
    const revision = page.revisions?.[0];
    const content = revision?.slots?.main?.content;
    if (page.missing || !page.title || !page.fullurl || !revision?.revid || !revision.timestamp || typeof content !== "string") return [];
    const text = wikiMarkupToText(content);
    if (text.length < 20) return [];
    return [{
      title: page.title,
      url: page.fullurl,
      revision_id: revision.revid,
      wiki_timestamp: revision.timestamp,
      content: text,
    }];
  });
}

function chunkPage(content: string): string[] {
  return content.split(/\n+/).flatMap((line) => {
    if (line.length <= 900) return [line];
    const chunks: string[] = [];
    for (let start = 0; start < line.length; start += 850) chunks.push(line.slice(start, start + 900));
    return chunks;
  });
}

/** Rank only matching source chunks, so the model receives a small relevant excerpt rather than entire wiki pages. */
export function rankSabWikiSnippets(question: string, pages: SabWikiPage[], maxCharacters = 3600): string {
  const terms = [...termsFor(question)];
  if (!terms.length || !pages.length || maxCharacters < 200) return "";

  const matches: { page: SabWikiPage; chunk: string; index: number; score: number }[] = [];
  const normalizedQuestion = normalize(question);
  const explicitlyNamedPages = pages.filter((page) => normalizedQuestion.includes(normalize(page.title)));
  const pagesToSearch = explicitlyNamedPages.length ? explicitlyNamedPages : pages;
  for (const page of pagesToSearch) {
    const titleTerms = termsFor(page.title);
    chunkPage(page.content).forEach((chunk, index) => {
      const normalizedChunk = normalize(chunk);
      let score = 0;
      for (const term of terms) {
        if (!normalizedChunk.includes(term)) continue;
        score += term.length >= 5 ? 1.5 : 1;
        if (titleTerms.has(term)) score += 1;
      }
      if (score >= 1.5) matches.push({ page, chunk, index, score });
    });
  }

  const selected = matches
    .sort((a, b) => b.score - a.score)
    .slice(0, 14)
    .sort((a, b) => a.page.title.localeCompare(b.page.title) || a.index - b.index);

  let result = "";
  let currentTitle = "";
  for (const match of selected) {
    const header = match.page.title === currentTitle
      ? ""
      : `\nSOURCE: ${match.page.title} | ${match.page.url} | wiki revision ${match.page.revision_id} (${match.page.wiki_timestamp})\n`;
    const addition = `${header}${match.chunk}\n`;
    if (result.length + addition.length > maxCharacters) continue;
    result += addition;
    currentTitle = match.page.title;
  }
  return result.trim();
}

async function getStoredPages(): Promise<SabWikiPage[]> {
  const now = Date.now();
  if (wikiCache && wikiCache.expiresAt > now) return wikiCache.rows;

  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  if (!supabaseAdmin) return [];
  const { data, error } = await supabaseAdmin
    .from("sab_wiki_pages")
    .select("title, url, revision_id, wiki_timestamp, content, synced_at")
    .order("title", { ascending: true });
  if (error || !Array.isArray(data)) {
    console.warn("SAB Wiki cache read failed", error?.code ?? "no rows");
    return wikiCache?.rows ?? [];
  }

  wikiCache = { rows: data, expiresAt: now + 60_000 };
  return data;
}

export async function getSabWikiKnowledge(question: string): Promise<SabWikiKnowledge> {
  try {
    const pages = await getStoredPages();
    return {
      context: rankSabWikiSnippets(question, pages),
      version: pages.length
        ? pages.map((page) => `${page.title}:${page.revision_id}`).sort().join("|")
        : "wiki-unavailable",
    };
  } catch {
    return { context: "", version: "wiki-unavailable" };
  }
}

/** Fetch all seven pages in one MediaWiki request, then atomically upsert the small private cache. */
export async function syncSabWiki(): Promise<{ syncedAt: string; pages: { title: string; revisionId: number }[] }> {
  const url = new URL(SAB_WIKI_API_URL);
  url.searchParams.set("action", "query");
  url.searchParams.set("prop", "revisions|info");
  url.searchParams.set("rvprop", "content|ids|timestamp");
  url.searchParams.set("rvslots", "main");
  url.searchParams.set("inprop", "url");
  url.searchParams.set("titles", SAB_WIKI_PAGE_TITLES.join("|"));
  url.searchParams.set("format", "json");
  url.searchParams.set("formatversion", "2");

  const response = await fetch(url, {
    headers: { Accept: "application/json", "User-Agent": "BrainrotIntel/1.0 (SAB Wiki scheduled refresh)" },
    signal: AbortSignal.timeout(4500),
  });
  if (!response.ok) throw new Error(`SAB Wiki returned HTTP ${response.status}.`);
  const pages = parseSabWikiResponse(await response.json());
  const titles = new Set(pages.map((page) => page.title));
  const missing = SAB_WIKI_PAGE_TITLES.filter((title) => !titles.has(title));
  if (missing.length) throw new Error(`SAB Wiki refresh incomplete: ${missing.join(", ")}.`);

  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  if (!supabaseAdmin) throw new Error("The private wiki cache is not configured.");
  const syncedAt = new Date().toISOString();
  const { error } = await supabaseAdmin.from("sab_wiki_pages").upsert(
    pages.map((page) => ({ ...page, synced_at: syncedAt })),
    { onConflict: "title" },
  );
  if (error) throw new Error(`Could not save the SAB Wiki refresh (${error.code ?? "database error"}).`);

  wikiCache = { rows: pages.map((page) => ({ ...page, synced_at: syncedAt })), expiresAt: Date.now() + 60_000 };
  return { syncedAt, pages: pages.map((page) => ({ title: page.title, revisionId: page.revision_id })) };
}
