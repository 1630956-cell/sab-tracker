
/**
 * Verified overrides for gaps or stale values in generated SAB source snapshots.
 *
 * Keep corrections here rather than scattering special cases throughout the
 * answer engine. Every record must include provenance and a review date.
 */
export type VerifiedBrainrotDataCorrection = {
  name: string;
  rarity?: string;
  baseIncomePerSecond?: number;
  baseIncomeDisplay?: string;
  buyCost?: number;
  obtainMethod?: string;
  sourceLabel: string;
  sourceUrl: string;
  sourceUpdatedAt?: string;
  verifiedAt: string;
  note: string;
};

export const VERIFIED_BRAINROT_DATA_CORRECTIONS: readonly VerifiedBrainrotDataCorrection[] = [
  {
    name: "Noobini Pizzanini",
    rarity: "Common",
    baseIncomePerSecond: 1,
    baseIncomeDisplay: "$1/s",
    buyCost: 25,
    obtainMethod: "Red Carpet spawn; can also be stolen",
    sourceLabel: "Steal a Brainrot Wiki — Noobini Pizzanini",
    sourceUrl: "https://stealabrainrot.wiki/wiki/noobini-pizzanini",
    sourceUpdatedAt: "2026-12-03",
    verifiedAt: "2026-12-04",
    note: "The generated Dec 2 roster snapshot showed an unknown income, but the character page explicitly lists $1/s and $25 cost.",
  },
];

function normalizeBrainrotName(name: string): string {
  return name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
}

const correctionByName = new Map(
  VERIFIED_BRAINROT_DATA_CORRECTIONS.map((entry) => [normalizeBrainrotName(entry.name), entry]),
);

export function getVerifiedBrainrotDataCorrection(name: string): VerifiedBrainrotDataCorrection | undefined {
  return correctionByName.get(normalizeBrainrotName(name));
}

/** Append provenance-bearing facts to retrieved AI context so stale snapshots cannot win. */
export function getVerifiedBrainrotCorrectionsContext(): string {
  if (VERIFIED_BRAINROT_DATA_CORRECTIONS.length === 0) return "";
  const lines = VERIFIED_BRAINROT_DATA_CORRECTIONS.map((entry) => {
    const facts = [
      entry.rarity ? `rarity ${entry.rarity}` : null,
      entry.baseIncomeDisplay ? `base income ${entry.baseIncomeDisplay} (${entry.baseIncomePerSecond}/s)` : null,
      entry.buyCost != null ? `buy cost $${entry.buyCost}` : null,
      entry.obtainMethod ? `obtain method ${entry.obtainMethod}` : null,
    ].filter(Boolean).join("; ");
    return `- **${entry.name}**: ${facts}. Correction source: ${entry.sourceLabel} (${entry.sourceUpdatedAt ?? "date not stated"}); verified ${entry.verifiedAt}. ${entry.note} ${entry.sourceUrl}`;
  });
  return `VERIFIED DATA CORRECTIONS — these provenance-bearing records override blank or stale snapshot values:\n${lines.join("\n")}`;
}
