
import { useMemo, useState } from "react";
import { Activity, ArrowDownUp, Search, Sparkles, TrendingUp } from "lucide-react";
import { MutationMatrix } from "@/components/MutationMatrix";
import { UNITS } from "@/lib/codex-data";
import { money } from "@/lib/mutations";

type Unit = (typeof UNITS)[number];

const RARITIES = ["All", "OG", "Secret", "Brainrot God", "Limited", "Mythic", "Legendary", "Epic", "Rare", "Common", "Unknown"];
const RARITY_STYLES: Record<string, string> = {
  OG: "border-amber-400/40 bg-amber-400/10 text-amber-300",
  Secret: "border-violet-400/40 bg-violet-400/10 text-violet-300",
  "Brainrot God": "border-primary/40 bg-primary/10 text-primary",
  Limited: "border-rose-400/40 bg-rose-400/10 text-rose-300",
};

function incomeOf(unit: Unit): number {
  return Number.isFinite(unit[3]) && unit[3] > 0 ? unit[3] : 0;
}

function compareIncome(a: Unit, b: Unit): number {
  return incomeOf(b) - incomeOf(a);
}

export function MutationLabPanel({ initialUnitName = "" }: { initialUnitName?: string }) {
  const sortedUnits = useMemo(
    () => [...UNITS].sort((a, b) => compareIncome(a, b) || a[0].localeCompare(b[0])),
    [],
  );
  const defaultUnit = sortedUnits.find((unit) => incomeOf(unit) > 0) ?? sortedUnits[0];
  const [selectedName, setSelectedName] = useState(initialUnitName || defaultUnit?.[0] || "");
  const [search, setSearch] = useState("");
  const [rarity, setRarity] = useState("All");

  const selectedUnit = UNITS.find((unit) => unit[0] === selectedName) ?? defaultUnit;
  const filteredUnits = useMemo(() => {
    const term = search.trim().toLocaleLowerCase();
    return sortedUnits.filter((unit) => {
      const matchesRarity = rarity === "All" || unit[1] === rarity;
      const matchesSearch = !term || `${unit[0]} ${unit[1]} ${unit[4] ?? ""}`.toLocaleLowerCase().includes(term);
      return matchesRarity && matchesSearch;
    });
  }, [rarity, search, sortedUnits]);
  const selectUnits = useMemo(() => {
    if (!selectedUnit || filteredUnits.some((unit) => unit[0] === selectedUnit[0])) return filteredUnits;
    return [selectedUnit, ...filteredUnits];
  }, [filteredUnits, selectedUnit]);

  const knownCount = UNITS.filter((unit) => incomeOf(unit) > 0).length;
  const topUnit = sortedUnits.find((unit) => incomeOf(unit) > 0);
  const selectedIncome = selectedUnit ? incomeOf(selectedUnit) : 0;

  return (
    <section className="space-y-5" aria-label="Mutation and trait lab">
      <header className="relative overflow-hidden rounded-3xl border border-primary/20 bg-gradient-to-br from-primary/15 via-card to-card p-5 shadow-sm sm:p-7">
        <div aria-hidden="true" className="pointer-events-none absolute -right-12 -top-16 h-48 w-48 rounded-full bg-primary/10 blur-3xl" />
        <div className="relative flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-background/60 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-primary">
              <Sparkles className="h-3.5 w-3.5" /> Build · compare · calculate
            </div>
            <h2 className="mt-3 text-2xl font-black tracking-tight sm:text-3xl">Mutation &amp; Trait Lab</h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
              Choose a Brainrot, select one mutation and stack traits. The result updates as you make selections—no dragging required.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:min-w-[270px]">
            <div className="rounded-2xl border border-border/70 bg-background/65 p-3">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Roster entries</p>
              <p className="mt-1 font-mono text-2xl font-bold">{UNITS.length.toLocaleString("en-US")}</p>
            </div>
            <div className="rounded-2xl border border-border/70 bg-background/65 p-3">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Income known</p>
              <p className="mt-1 font-mono text-2xl font-bold">{knownCount.toLocaleString("en-US")}</p>
            </div>
          </div>
        </div>
      </header>

      <div className="grid gap-4 xl:grid-cols-[minmax(280px,0.8fr)_minmax(0,1.5fr)]">
        <section className="surface min-w-0 space-y-4 p-4 sm:p-5" aria-label="Choose a Brainrot">
          <div className="flex items-center gap-2">
            <div className="grid h-9 w-9 place-items-center rounded-xl bg-primary/10 text-primary"><Search className="h-4 w-4" /></div>
            <div>
              <h3 className="font-bold">Choose your Brainrot</h3>
              <p className="text-xs text-muted-foreground">Search the roster or select a rarity.</p>
            </div>
          </div>

          <label className="relative block">
            <span className="sr-only">Search Brainrots</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.currentTarget.value)}
              placeholder="Search Brainrot names..."
              className="h-11 w-full rounded-xl border border-input bg-background pl-9 pr-3 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
            />
          </label>

          <div className="flex flex-wrap gap-1.5">
            {RARITIES.map((item) => (
              <button
                type="button"
                key={item}
                onClick={() => setRarity(item)}
                aria-pressed={rarity === item}
                className={`rounded-full px-2.5 py-1 text-[10px] font-semibold transition ${rarity === item ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground hover:bg-accent"}`}
              >
                {item}
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between gap-2 border-t border-border/70 pt-3 text-xs text-muted-foreground">
            <span>{filteredUnits.length.toLocaleString("en-US")} matches</span>
            <span className="inline-flex items-center gap-1"><ArrowDownUp className="h-3.5 w-3.5" /> Highest income first</span>
          </div>

          <label className="block space-y-1.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Selected Brainrot</span>
            <select
              value={selectedUnit?.[0] ?? ""}
              onChange={(event) => setSelectedName(event.currentTarget.value)}
              className="h-12 w-full rounded-xl border border-input bg-background px-3 text-sm font-semibold text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
            >
              {selectUnits.map((unit) => (
                <option key={unit[0]} value={unit[0]}>
                  {unit[0]} · {unit[1]} · {incomeOf(unit) > 0 ? `${money(incomeOf(unit))}/s` : "income unknown"}
                </option>
              ))}
            </select>
          </label>

          <div className="rounded-2xl border border-primary/20 bg-primary/5 p-4">
            {selectedUnit ? (
              <>
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <h4 className="text-lg font-extrabold leading-tight">{selectedUnit[0]}</h4>
                  <span className={`rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase ${RARITY_STYLES[selectedUnit[1]] ?? "border-border bg-secondary text-muted-foreground"}`}>{selectedUnit[1]}</span>
                </div>
                <div className="mt-3 flex items-end justify-between gap-3">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Base income</p>
                    <p className="mt-1 font-mono text-2xl font-black text-primary">{selectedIncome > 0 ? money(selectedIncome) : "Unknown"}<span className="ml-1 text-xs font-semibold text-muted-foreground">{selectedIncome > 0 ? "/s" : ""}</span></p>
                  </div>
                  {selectedUnit[6] != null && <div className="text-right"><p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Published copies</p><p className="mt-1 font-mono text-sm font-bold">{selectedUnit[6].toLocaleString("en-US")}</p></div>}
                </div>
                {selectedUnit[4] && <p className="mt-3 border-t border-border/70 pt-3 text-xs leading-relaxed text-muted-foreground">{selectedUnit[4]}</p>}
                {selectedUnit[5] && <p className="mt-2 text-[10px] text-muted-foreground/70">Added {selectedUnit[5]}</p>}
              </>
            ) : (
              <p className="text-sm text-muted-foreground">No Brainrots match the current filters.</p>
            )}
          </div>

          {topUnit && <p className="text-[11px] leading-relaxed text-muted-foreground"><TrendingUp className="mr-1 inline h-3.5 w-3.5 text-primary" /> Highest published base income in this roster: <strong className="text-foreground">{topUnit[0]}</strong> ({money(incomeOf(topUnit))}/s).</p>}
        </section>

        <div className="min-w-0">
          {selectedUnit && selectedIncome > 0 ? (
            <MutationMatrix key={selectedUnit[0]} perSec={selectedIncome} unitName={selectedUnit[0]} inline />
          ) : (
            <div className="surface flex min-h-64 items-center justify-center p-6 text-center">
              <div className="max-w-sm">
                <Activity className="mx-auto h-8 w-8 text-muted-foreground" />
                <h3 className="mt-3 font-bold">Income data unavailable</h3>
                <p className="mt-1 text-sm text-muted-foreground">This Brainrot has no published base income in the current roster, so a reliable mutation calculation cannot be shown.</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
