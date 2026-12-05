import { useMemo, useState } from "react";
import { Activity, ArrowDownWideNarrow, ArrowUpRight, CalendarDays, Check, Copy, Crown, Database, Search, ShieldAlert, Users, type LucideIcon } from "lucide-react";
import { ALL_CODES, OFFICIAL_UPDATES, SCAMS, UNITS } from "@/lib/codex-data";

type Unit = (typeof UNITS)[number];
type Sort = "income" | "exist" | "name";
type View = "units" | "rarest" | "updates" | "codes" | "scams";

const RARITIES = ["All", "OG", "Secret", "Brainrot God", "Limited", "Mythic", "Legendary", "Epic", "Rare", "Common", "Unknown"];
const RARITY_STYLE: Record<string, string> = {
  OG: "border-amber-400/40 bg-amber-400/10 text-amber-300",
  Secret: "border-violet-400/40 bg-violet-400/10 text-violet-300",
  "Brainrot God": "border-primary/35 bg-primary/10 text-primary",
  Limited: "border-rose-400/40 bg-rose-400/10 text-rose-300",
};
const VIEWS: [View, string][] = [
  ["units", `Brainrots (${UNITS.length})`],
  ["rarest", "Rarest"],
  ["updates", `Updates (${OFFICIAL_UPDATES.length})`],
  ["codes", `Codes (${ALL_CODES.length})`],
  ["scams", "Trade safety"],
];

function income(unit: Unit): number {
  return Number.isFinite(unit[3]) && unit[3] > 0 ? unit[3] : 0;
}

function fmt(n: number): string {
  return n.toLocaleString("en-US");
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`rounded-full px-3 py-1.5 text-[11px] font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${active ? "bg-primary text-primary-foreground shadow-sm" : "bg-secondary text-secondary-foreground hover:bg-accent"}`}
    >
      {children}
    </button>
  );
}

function StatCard({ icon: Icon, label, value, detail }: { icon: LucideIcon; label: string; value: string; detail?: string }) {
  return (
    <div className="surface min-w-0 rounded-2xl p-4">
      <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground"><Icon className="h-4 w-4 text-primary" />{label}</div>
      <p className="mt-2 truncate text-xl font-black tracking-tight text-foreground sm:text-2xl">{value}</p>
      {detail && <p className="mt-1 truncate text-[11px] text-muted-foreground">{detail}</p>}
    </div>
  );
}

export function CodexPanel({ onOpenMutationLab }: { onOpenMutationLab?: (unitName: string) => void } = {}) {
  const [view, setView] = useState<View>("units");
  const [query, setQuery] = useState("");
  const [rarity, setRarity] = useState("All");
  const [sort, setSort] = useState<Sort>("income");
  const [limit, setLimit] = useState(48);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const term = query.trim().toLocaleLowerCase();

  const rankedUnits = useMemo(() => {
    const filtered = UNITS.filter((unit) => {
      const matchesRarity = rarity === "All" || unit[1] === rarity;
      const searchable = `${unit[0]} ${unit[1]} ${unit[4] ?? ""} ${unit[5] ?? ""}`.toLocaleLowerCase();
      return matchesRarity && (!term || searchable.includes(term));
    });

    if (view === "rarest") {
      return filtered
        .filter((unit) => unit[6] != null && Number.isFinite(unit[6]))
        .sort((a, b) => (a[6] ?? Number.POSITIVE_INFINITY) - (b[6] ?? Number.POSITIVE_INFINITY));
    }

    if (sort === "income") return [...filtered].sort((a, b) => income(b) - income(a) || a[0].localeCompare(b[0]));
    if (sort === "exist") return [...filtered].sort((a, b) => (a[6] ?? Number.POSITIVE_INFINITY) - (b[6] ?? Number.POSITIVE_INFINITY));
    return [...filtered].sort((a, b) => a[0].localeCompare(b[0]));
  }, [rarity, sort, term, view]);

  const highest = useMemo(() => [...UNITS].filter((unit) => income(unit) > 0).sort((a, b) => income(b) - income(a))[0], []);
  const counted = useMemo(() => UNITS.filter((unit) => unit[6] != null && Number.isFinite(unit[6]) && unit[6] > 0), []);
  const rarest = useMemo(() => [...counted].sort((a, b) => (a[6] ?? Infinity) - (b[6] ?? Infinity))[0], [counted]);
  const incomeKnown = useMemo(() => UNITS.filter((unit) => income(unit) > 0).length, []);

  async function copyCode(code: string) {
    try {
      await navigator.clipboard?.writeText(code);
      setCopiedCode(code);
      window.setTimeout(() => setCopiedCode((current) => current === code ? null : current), 1500);
    } catch {
      setCopiedCode(null);
    }
  }

  return (
    <section className="space-y-5" aria-label="Brainrot Codex">
      <header className="relative overflow-hidden rounded-3xl border border-border bg-gradient-to-br from-card via-card to-primary/10 p-5 sm:p-7">
        <div aria-hidden="true" className="pointer-events-none absolute -right-12 -top-14 h-44 w-44 rounded-full bg-primary/10 blur-3xl" />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-primary"><Database className="h-3.5 w-3.5" /> SAB encyclopedia</div>
            <h2 className="mt-3 text-2xl font-black tracking-tight sm:text-3xl">Brainrot Codex</h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">Search the roster, compare base income and check published existence counts. Missing facts stay marked as unknown instead of being guessed.</p>
          </div>
          <div className="rounded-2xl border border-border bg-background/70 px-4 py-3">
            <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Roster coverage</p>
            <p className="mt-1 font-mono text-2xl font-black">{UNITS.length.toLocaleString("en-US")} <span className="text-xs font-medium text-muted-foreground">entries</span></p>
            <p className="text-[11px] text-muted-foreground">{incomeKnown} with published income · {counted.length} with published counts</p>
          </div>
        </div>
      </header>

      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard icon={Crown} label="Highest base income" value={highest?.[0] ?? "—"} detail={highest ? `${highest[2]} per second` : "No published value"} />
        <StatCard icon={Users} label="Rarest known" value={rarest?.[0] ?? "—"} detail={rarest?.[6] != null ? `${fmt(rarest[6])} published copies` : "No published count"} />
        <StatCard icon={Activity} label="Income coverage" value={`${incomeKnown}/${UNITS.length}`} detail="Entries with a numeric base income" />
      </div>

      <div className="flex gap-1 overflow-x-auto rounded-2xl border border-border bg-card/70 p-1" role="tablist" aria-label="Codex views">
        {VIEWS.map(([id, label]) => (
          <button
            type="button"
            role="tab"
            key={id}
            aria-selected={view === id}
            onClick={() => { setView(id); setLimit(48); }}
            className={`shrink-0 rounded-xl px-3 py-2.5 text-xs font-bold transition ${view === id ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-secondary hover:text-foreground"}`}
          >
            {label}
          </button>
        ))}
      </div>

      <label className="relative block">
        <span className="sr-only">Search Codex</span>
        <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input value={query} onChange={(event) => { setQuery(event.currentTarget.value); setLimit(48); }} placeholder="Search Brainrots, obtain methods, updates or codes..." className="h-12 w-full rounded-2xl border border-input bg-card pl-11 pr-4 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10" />
      </label>

      {(view === "units" || view === "rarest") && (
        <>
          <div className="flex flex-wrap gap-2">
            {RARITIES.map((item) => <Chip key={item} active={rarity === item} onClick={() => { setRarity(item); setLimit(48); }}>{item}</Chip>)}
          </div>
          {view === "units" && (
            <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1 font-semibold"><ArrowDownWideNarrow className="h-3.5 w-3.5" />Sort</span>
              {(["income", "exist", "name"] as Sort[]).map((key) => <Chip key={key} active={sort === key} onClick={() => setSort(key)}>{key === "income" ? "Income: high to low" : key === "exist" ? "Fewest copies" : "A–Z"}</Chip>)}
              <span className="ml-auto">{rankedUnits.length.toLocaleString("en-US")} results</span>
            </div>
          )}

          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {rankedUnits.slice(0, limit).map((unit, index) => {
              const hasIncome = income(unit) > 0;
              const hasObtain = Boolean(unit[4] && String(unit[4]).trim());
              const hasExist = unit[6] != null;
              return (
                <article key={`${unit[0]}-${index}`} className="surface flex min-w-0 flex-col gap-3 rounded-2xl p-4 transition hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-lg">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="break-words text-sm font-extrabold leading-snug">{view === "rarest" && <span className="mr-1 font-mono text-primary">#{index + 1}</span>}{unit[0]}</h3>
                      {unit[5] && <p className="mt-1 text-[10px] text-muted-foreground">Added {unit[5]}</p>}
                    </div>
                    <span className={`shrink-0 rounded-full border px-2 py-1 text-[9px] font-bold uppercase tracking-wide ${RARITY_STYLE[unit[1]] ?? "border-border bg-secondary text-muted-foreground"}`}>{unit[1]}</span>
                  </div>

                  <div className="flex items-end justify-between gap-2 border-y border-border/70 py-3">
                    <div className="min-w-0">
                      <p className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground">Base income</p>
                      <p className={`mt-1 truncate font-mono text-xl font-black ${hasIncome ? "text-primary" : "text-muted-foreground"}`}>{hasIncome ? unit[2] : "Not published"}</p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground">Exist count</p>
                      <p className="mt-1 font-mono text-sm font-bold">{hasExist ? fmt(unit[6]!) : "—"}</p>
                    </div>
                  </div>

                  <div className="min-h-10">
                    <p className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground">How to obtain</p>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">{hasObtain ? unit[4] : "No verified obtain method recorded yet."}</p>
                  </div>

                  <div className="mt-auto flex items-center justify-between gap-2 border-t border-border/70 pt-3">
                    <div className="flex flex-wrap gap-1.5">
                      {hasIncome && <span className="rounded-full bg-primary/10 px-2 py-1 text-[9px] font-semibold text-primary">Income known</span>}
                      {hasExist && <span className="rounded-full bg-secondary px-2 py-1 text-[9px] font-semibold text-muted-foreground">Count published</span>}
                    </div>
                    {onOpenMutationLab && hasIncome && (
                      <button type="button" onClick={() => onOpenMutationLab(unit[0])} className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-primary/25 bg-primary/5 px-2.5 py-2 text-[10px] font-bold text-primary transition hover:bg-primary/10">
                        Calculate <ArrowUpRight className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
          {rankedUnits.length > limit && <button type="button" onClick={() => setLimit((current) => current + 48)} className="w-full rounded-xl border border-border bg-secondary/70 py-3 text-sm font-bold transition hover:bg-accent">Show {Math.min(48, rankedUnits.length - limit)} more · {rankedUnits.length - limit} remaining</button>}
          {rankedUnits.length === 0 && <p className="rounded-2xl border border-dashed border-border px-4 py-10 text-center text-sm text-muted-foreground">No matches. Try another name or rarity.</p>}
          {view === "rarest" && <p className="text-xs leading-relaxed text-muted-foreground">Only entries with a published positive existence count are ranked. Unpublished counts are excluded rather than treated as zero.</p>}
        </>
      )}

      {view === "updates" && (
        <ol className="relative space-y-3 border-l border-border pl-5">
          {OFFICIAL_UPDATES.filter((update) => !term || update.join(" ").toLocaleLowerCase().includes(term)).map((update) => (
            <li key={`${update[0]}-${update[1]}`} className="surface relative rounded-2xl p-4 sm:p-5">
              <span className="absolute -left-[27px] top-5 h-3 w-3 rounded-full bg-primary shadow-[0_0_14px_hsl(var(--primary)/0.5)]" />
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-bold"><span className="mr-2 font-mono text-primary">{update[0]}</span>{update[1]}</h3>
                <span className="inline-flex items-center gap-1 text-xs text-muted-foreground"><CalendarDays className="h-3 w-3" />{update[2]}</span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{update[3]}</p>
            </li>
          ))}
        </ol>
      )}

      {view === "codes" && (
        <div className="grid gap-2 sm:grid-cols-2">
          {ALL_CODES.filter((code) => !term || code.join(" ").toLocaleLowerCase().includes(term)).map((code) => (
            <div key={code[0]} className="surface flex min-w-0 flex-wrap items-center gap-2 rounded-xl p-3">
              <button type="button" onClick={() => void copyCode(code[0])} title="Copy code" className="inline-flex items-center gap-1.5 rounded-lg bg-secondary px-2.5 py-2 font-mono text-xs font-bold transition hover:bg-accent">
                {copiedCode === code[0] ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}{code[0]}
              </button>
              <span className="min-w-0 flex-1 text-xs">{code[2]}</span>
              <span className="text-[10px] text-muted-foreground">{code[4]}</span>
              <span className={`rounded-full px-2 py-1 text-[9px] font-bold uppercase ${code[3] === "active" ? "bg-emerald-500/10 text-emerald-500" : "bg-secondary text-muted-foreground"}`}>{code[3]}</span>
            </div>
          ))}
        </div>
      )}

      {view === "scams" && (
        <div className="grid gap-3 sm:grid-cols-2">
          {SCAMS.filter((scam) => !term || scam.join(" ").toLocaleLowerCase().includes(term)).map((scam) => (
            <article key={scam[0]} className="surface rounded-2xl p-4">
              <div className="flex items-center gap-2"><ShieldAlert className="h-4 w-4 text-destructive" /><h3 className="font-bold text-destructive">{scam[0]}</h3></div>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{scam[1]}</p>
              <p className="mt-3 rounded-xl bg-secondary/70 p-3 text-xs leading-relaxed"><strong className="text-primary">Stay safe:</strong> {scam[2]}</p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
