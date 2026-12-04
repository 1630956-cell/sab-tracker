import { describe, expect, it } from "vitest";
import { parseSabWikiResponse, rankSabWikiSnippets, wikiMarkupToText } from "./sab-wiki";

describe("SAB Wiki sync parsing", () => {
  it("keeps facts while removing markup and files", () => {
    const text = wikiMarkupToText("[[File:Secret.png|thumb]]\n{{Character|title2=Esok Sekolah|income=$30M/s}}");
    expect(text).toContain("Esok Sekolah");
    expect(text).toContain("$30M/s");
    expect(text).not.toContain("Secret.png");
    expect(text).not.toContain("{{");
  });

  it("parses live MediaWiki revision content", () => {
    const pages = parseSabWikiResponse({
      query: {
        pages: [{
          title: "Brainrots",
          fullurl: "https://stealabrainrot.fandom.com/wiki/Brainrots",
          revisions: [{ revid: 200599, timestamp: "2026-11-28T23:50:00Z", slots: { main: { content: "{{Character|name=Meowl|income=$600M/s}}" } } }],
        }],
      },
    });
    expect(pages).toHaveLength(1);
    expect(pages[0]?.revision_id).toBe(200599);
    expect(pages[0]?.content).toContain("Meowl");
  });

  it("skips missing pages instead of saving empty content", () => {
    expect(parseSabWikiResponse({ query: { pages: [{ title: "Missing", missing: true }] } })).toEqual([]);
  });
});

describe("SAB Wiki fast retrieval", () => {
  const pages = [{
    title: "Brainrots",
    url: "https://stealabrainrot.fandom.com/wiki/Brainrots",
    revision_id: 200599,
    wiki_timestamp: "2026-11-28T23:50:00Z",
    content: "Meowl · OG · $600M/s\nCelestial Pegasus · Secret · $175M/s · winged horse",
  }];

  it("returns only relevant sourced chunks", () => {
    const result = rankSabWikiSnippets("How much does Celestial Pegasus make?", pages);
    expect(result).toContain("Celestial Pegasus · Secret · $175M/s");
    expect(result).toContain(pages[0]!.url);
    expect(result).not.toContain("Meowl · OG");
  });

  it("prefers an explicitly named source page over broad name matches", () => {
    const brosPage = { ...pages[0]!, title: "Bros Machine", content: "Bros Machine · combine two exact Brainrots" };
    const result = rankSabWikiSnippets("What is the Bros Machine?", [...pages, brosPage]);
    expect(result).toContain("combine two exact Brainrots");
    expect(result).not.toContain("Celestial Pegasus");
  });

  it("returns no context for unrelated questions", () => {
    expect(rankSabWikiSnippets("favorite taco", pages)).toBe("");
  });
});
