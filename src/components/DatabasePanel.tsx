import { useMemo, useState } from "react";
import { DB } from "@/lib/brainrot-db";
import { UNITS } from "@/lib/codex-data";
import { Button } from "@/components/ui/button";
import { CorrectionSuggestions } from "./CorrectionSuggestions";
import { getVerifiedBrainrotDataCorrection } from "@/lib/brainrot-data-corrections";
import { Database, MessageSquare, Search } from "lucide-react";

type Row = { a: string; b: string; tag?: string };
type Section = { id: string; title: string; rows: Row[] };

function monthLabel(ym: string) {
  const [y, m] = ym.split("-").map(Number);
  if (!y || !m) return ym;
  return new Date(Date.UTC(y, m - 1, 1)).toLocaleString("en-US", { month: "short", year: "numeric", timeZone: "UTC" });
}

const SECTIONS: Section[] = [
  { id: "brainrots", title: "Brainrot roster", rows: UNITS.map((unit) => {
    const correction = getVerifiedBrainrotDataCorrection(unit[0]);
    return { a: unit[0], b: `${unit[1]} · ${correction?.baseIncomeDisplay ?? unit[2] ?? "Income unknown"} · ${unit[6] == null ? "Exist count unpublished" : `${unit[6].toLocaleString()} exist`} · ${unit[4] || "Obtain method unverified"}` };
  }) },
  { id: "newest", title: "New Brainrots — released & announced", rows: DB.newest.map((n) => ({ a: n.name, b: n.note, tag: n.note.includes("announcement") ? "announced" : "new" })) },
  { id: "secret-lucky-block", title: "Secret Lucky Block drops", rows: DB.secretLuckyBlock.map((drop) => ({ a: drop.name, b: `${drop.income} · ${drop.chance} chance`, ...(drop.name === "Celestial Pegasus" ? { tag: "Best" } : {}) })) },
  {
    id: "exists",
    title: "Leaked Exist Counts (Rarest Brainrots)",
    rows: UNITS.filter((u) => u[6] != null)
      .sort((a, b) => (a[6] ?? 1e9) - (b[6] ?? 1e9))
      .map((u) => ({
        a: `${u[0]} (${u[1]})`,
        b: `${u[6]?.toLocaleString()} exist · Income: ${u[2] || "—"} · ${u[4]}`,
        tag: (u[6] ?? 1e9) < 10000 ? "Grail" : "Rare",
      })),
  },
  { id: "upcoming", title: "Coming up", rows: DB.upcoming.map((u) => ({ a: u.when, b: u.event, tag: u.status })) },
  { id: "sammy", title: "Sammy — everything known", rows: DB.sammy.map((s) => ({ a: s.label, b: s.value })) },
  { id: "obtain", title: "Every way to get a Brainrot", rows: DB.obtain.map((o) => ({ a: o.method, b: o.how })) },
  { id: "timeline", title: "Event & update timeline (by month)", rows: DB.timeline.map((t) => ({ a: monthLabel(t.month), b: t.event, ...((() => { const update = t.event.match(/\bUpdate\s+(\d+(?:\.\d+)?)/i)?.[1]; return update ? { tag: `#${update}` } : {}; })()) })) },
  { id: "bros", title: "Bros Machine recipes", rows: DB.bros.map((b) => ({ a: b.name, b: `${b.recipe} · ${b.income}`, ...(b.income.startsWith("New") ? { tag: "new" } : {}) })) },
  { id: "rarities", title: "Rarities", rows: DB.rarities.map((r) => ({ a: r.name, b: r.note })) },
  { id: "mutations", title: "Mutations", rows: DB.mutations.map((m) => ({ a: m.name, b: m.note })) },
  { id: "traits", title: "Traits", rows: DB.traits.map((m) => ({ a: m.name, b: m.note })) },
  { id: "codes", title: "Codes", rows: DB.codes.map((c) => ({ a: c.code, b: c.reward, tag: c.status })) },
  { id: "records", title: "Records", rows: DB.records.map((r) => ({ a: r.when, b: r.record })) },
];

export function DatabasePanel() {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<string>("brainrots");
  const [view, setView] = useState<"facts" | "corrections">("facts");
  const [limit, setLimit] = useState(60);
  const filtered = useMemo(() => {
    const s = q.toLowerCase().trim();
    return SECTIONS.filter((sec) => open === "all" || sec.id === open)
      .map((sec) => ({ ...sec, rows: s ? sec.rows.filter((r) => s.split(/\s+/).every((word) => `${r.a} ${r.b} ${r.tag ?? ""}`.toLowerCase().includes(word))) : sec.rows }))
      .filter((sec) => sec.rows.length > 0);
  }, [q, open]);

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="flex items-center gap-2 text-xl font-bold"><Database className="h-5 w-5 text-primary" />Database</h2><span className="font-mono text-xs text-muted-foreground">{UNITS.length} Brainrots</span></div>
      <div className="flex gap-2 border-b border-border pb-3">
        <Button variant={view === "facts" ? "secondary" : "ghost"} size="sm" onClick={() => setView("facts")}><Database />Game facts</Button>
        <Button variant={view === "corrections" ? "secondary" : "ghost"} size="sm" onClick={() => setView("corrections")}><MessageSquare />My corrections</Button>
      </div>
      {view === "corrections" ? <CorrectionSuggestions /> : <>
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1"><Search className="absolute left-3 top-3.5 h-4 w-4 text-muted-foreground" /><input aria-label="Search database" value={q} onChange={(e) => { setQ(e.target.value); setLimit(60); }} placeholder="Search names, income, recipes…" className="w-full rounded-lg border border-input bg-card py-3 pl-10 pr-3 text-sm outline-none focus:border-primary" /></div>
        <select aria-label="Database category" value={open} onChange={(e) => { setOpen(e.target.value); setLimit(60); }} className="max-w-full rounded-lg border border-input bg-background px-3 py-3 text-sm sm:max-w-64">
          <option value="all">All categories</option>{SECTIONS.map((section) => <option key={section.id} value={section.id}>{section.title}</option>)}
        </select>
      </div>
      <p className="text-xs text-muted-foreground">{filtered.reduce((sum, sec) => sum + sec.rows.length, 0)} matches · Snapshot {DB.asOf}</p>
      {filtered.map((sec) => (
        <article key={sec.id} className="border-t border-border py-5">
          <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-primary-glow">{sec.title}</h3>
          <dl className="divide-y divide-border">
            {sec.rows.slice(0, limit).map((r, i) => (
              <div key={`${r.a}-${i}`} className="grid gap-1 py-2 text-sm sm:grid-cols-[180px_1fr]">
                <dt className="font-medium text-foreground">{r.a}</dt>
                <dd className="text-muted-foreground">
                  {r.b}
                  {r.tag && <span className={`ml-2 rounded px-1.5 py-0.5 text-[10px] uppercase tracking-wide ${r.tag === "unconfirmed" || r.tag === "expired" ? "bg-destructive/15 text-destructive" : "bg-primary/15 text-primary"}`}>{r.tag}</span>}
                </dd>
              </div>
            ))}
          </dl>
          {sec.rows.length > limit && <Button variant="outline" size="sm" className="mt-4" onClick={() => setLimit((value) => value + 60)}>Show more</Button>}
        </article>
      ))}
      {filtered.length === 0 && <p className="text-sm text-muted-foreground">No matches.</p>}
      </>}
    </section>
  );
}
