/** Announced units are separate from released stats so missing values never become zeroes. */
export const CONFIRMED_BRAINROTS = [
  { name: "X Mas Moby", aliases: ["x mas moby", "xmas moby", "christmas moby"], reskinOf: null },
  { name: "Santa Santa Santa", aliases: ["santa santa santa"], reskinOf: "Dug dug dug" },
] as const;

export function confirmedBrainrotAnswer(question: string): string | null {
  const q = question.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  const matches = CONFIRMED_BRAINROTS.filter((unit) => unit.aliases.some((alias) => ` ${q} `.includes(` ${alias} `)));
  if (matches.length === 1) {
    const unit = matches[0]!;
    if (/\b(reskin|reskinned|based|original)\b/.test(q)) return unit.reskinOf ?? "Unknown";
    if (/\b(confirmed|real|announced)\b/.test(q)) return "Yes";
    if (/\b(income|rarity|cost|price|exists?|count|obtain|drop|release|when)\b/.test(q)) return "Unknown";
    return null;
  }
  // Reverse lookup: asking what is a base unit's reskin (e.g. "Dug dug dug reskin")
  const baseReskinMatch = CONFIRMED_BRAINROTS.find(
    (unit) => unit.reskinOf && ` ${q} `.includes(` ${unit.reskinOf.toLowerCase()} `) && /\b(reskin|reskinned|new reskin)\b/.test(q)
  );
  if (baseReskinMatch) return baseReskinMatch.name;
  return null;
}

export const CONFIRMED_BRAINROT_CONTEXT = CONFIRMED_BRAINROTS.map((unit) =>
  `${unit.name}: user-confirmed Christmas announcement on December 3, 2026.${unit.reskinOf ? ` Reskin of ${unit.reskinOf} (so ${unit.reskinOf}'s new reskin is ${unit.name}).` : ""} Income, rarity, obtain source, release date, and existence count are unverified. Confirmation is not proof of release.`
).join("\n");
