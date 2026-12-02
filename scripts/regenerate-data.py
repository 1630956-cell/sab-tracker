#!/usr/bin/env python3
"""Regenerate derived TypeScript game data from public/sab-db.json."""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "public" / "sab-db.json"
CODEX = ROOT / "src" / "lib" / "codex-data.ts"
AI_CONTEXT = ROOT / "src" / "lib" / "ai-context.ts"


def compact(value):
    return json.dumps(value, ensure_ascii=False, separators=(",", ":"))


def replace_export(source: str, name: str, value: str) -> str:
    pattern = re.compile(rf"export const {name}:[^=]+=[^\n]*;")
    updated, count = pattern.subn(value, source, count=1)
    if count != 1:
        raise RuntimeError(f"Could not replace {name}")
    return updated


def read_ts_string(source: str, name: str):
    marker = f"export const {name}: string = "
    start = source.index(marker) + len(marker)
    value, length = json.JSONDecoder().raw_decode(source[start:])
    return value, start, start + length


def write_ts_string(source: str, name: str, value: str) -> str:
    _, start, end = read_ts_string(source, name)
    return source[:start] + compact(value) + source[end:]


def unit_lines(units, core=False):
    separator = "|" if core else " | "
    lines = []
    for name, rarity, income, _, _, added, exists in units:
        income = income or "?"
        exists_text = "—" if core else ("—" if exists is None else str(exists))
        if core and exists is not None:
            exists_text = str(exists)
        added_text = "?" if core else (added or "?")
        lines.append(f"  {name}{separator}{rarity}{separator}{income}{separator}{exists_text}{separator}{added_text}")
    return "\n".join(lines)


def update_section(text: str, start_pattern: str, end_marker: str, replacement: str) -> str:
    match = re.search(start_pattern, text)
    if not match:
        raise RuntimeError(f"Missing section {start_pattern}")
    end = text.index(end_marker, match.start())
    return text[:match.start()] + replacement + text[end:]


def main():
    data = json.loads(SOURCE.read_text())
    units = data["units"]
    updates = data["updates"]
    meta = data["meta"]

    codex = CODEX.read_text()
    codex = re.sub(r"through Update \d+", f"through Update {meta['currentUpdate']}", codex, count=1)
    codex_units = [
        [name, rarity, income or "", per_second, obtain or "", added or "", exists]
        for name, rarity, income, per_second, obtain, added, exists in units
    ]
    codex = replace_export(codex, "UNITS", f"export const UNITS:Unit[]={compact(codex_units)};")
    official_updates = [[str(value) for value in update] for update in updates]
    codex = replace_export(codex, "OFFICIAL_UPDATES", f"export const OFFICIAL_UPDATES:[string,string,string,string][]={compact(official_updates)};")
    CODEX.write_text(codex)

    context_file = AI_CONTEXT.read_text()
    context, _, _ = read_ts_string(context_file, "AI_CONTEXT")
    lines = context.splitlines()
    lines[0] = f"STEAL A BRAINROT — CONTEXT (snapshot {meta['snapshot']}, Update {meta['currentUpdate']} {meta['build']}, 28 Nov 2026)"
    context = "\n".join(lines)
    context = context.replace(
        "5. Timmy Bros / Ball Bros recipes are undocumented - do not invent ingredient pairs.",
        "5. Timmy Bros and Bird Bros recipes are documented; Ball Bros ingredients remain unverified.",
    )
    context = context.replace("6. Update 76 prints as Oct 21 2026 on the wiki; the Saturday cadence puts it at 21 Nov 2026.\n", "")

    recipe_lines = []
    for name, ingredients, fee, minutes, income, delta, verified in data["recipes"]:
        ingredient_text = " + ".join(ingredients) if ingredients else "UNDOCUMENTED"
        recipe_lines.append(
            f"  {name} = {ingredient_text}; fee {fee or '?'}; {minutes if minutes is not None else '?'}min; "
            f"income {income}; delta {delta or '?'}; {'documented' if verified else 'unverified'}"
        )
    bros = "BROS MACHINE (U75; Bird Bros added U77):\n" + "\n".join(recipe_lines)
    context = update_section(context, r"BROS MACHINE[^\n]*\n", "\n\nCODES", bros)

    update_lines = ["UPDATES (%d):" % len(updates)]
    for number, title, date, description in sorted(updates, key=lambda row: float(row[0])):
        number_text = str(int(number)) if float(number).is_integer() else str(number)
        update_lines.append(f"  U{number_text} {date} — {title}: {description}")
    context = update_section(context, r"UPDATES \(\d+\):\n", "\n\nLEAKS", "\n".join(update_lines))

    units_text = f"UNITS ({len(units)}) — name | rarity | base income/s | exist count (— = unpublished) | added:\n" + unit_lines(units)
    context = update_section(context, r"UNITS \(\d+\) [^\n]*\n", "\n\nPER-MUTATION EXIST COUNTS", units_text)
    context_file = write_ts_string(context_file, "AI_CONTEXT", context)

    core, _, _ = read_ts_string(context_file, "AI_CONTEXT_CORE")
    core_units = units[:120] + [unit for unit in units[120:] if unit[6] is not None or unit in units[-10:]]
    core = f"STEAL A BRAINROT — CORE CONTEXT ({meta['snapshot']}, U{meta['currentUpdate']} {meta['build']})\n" + unit_lines(core_units, core=True)
    context_file = write_ts_string(context_file, "AI_CONTEXT_CORE", core)

    context_file = re.sub(
        r"Compact AI context built from public/sab-db\.json \(\d+ units, [\d,]+ variant counts,\n \* \d+ patches",
        f"Compact AI context built from public/sab-db.json ({len(units)} units, {meta['counts']['variantCounts']:,} variant counts,\n * {len(updates)} patches",
        context_file,
        count=1,
    )
    AI_CONTEXT.write_text(context_file)
    print(f"Regenerated {len(units)} units and {len(updates)} updates through Update {meta['currentUpdate']}.")


if __name__ == "__main__":
    main()
