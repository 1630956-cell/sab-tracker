import { createFileRoute } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useMemo, useState } from "react";
import { BRAND, brandMeta } from "@/lib/brand";
import { GAME, SAMMY, UPDATES, nextET } from "@/lib/game-data";
import { askGemini, getLiveStats } from "@/lib/game.functions";
import { AskPanel } from "@/components/AskPanel";
import { DatabasePanel } from "@/components/DatabasePanel";
import { DB } from "@/lib/brainrot-db";
import { CodexPanel } from "@/components/CodexPanel";
import { MutationLabPanel } from "@/components/MutationLabPanel";
import { BasePanel } from "@/components/BasePanel";
import { TradePanel } from "@/components/TradePanel";
import { FeedbackPanel } from "@/components/FeedbackPanel";
import { Button } from "@/components/ui/button";
import {
  Activity,
  ArrowLeftRight,
  ArrowUpRight,
  BookOpen,
  Bot,
  CalendarClock,
  Database,
  Dna,
  Eye,
  Flag,
  History,
  Moon,
  Sun,
  Users,
  Wallet,
  Zap,
  Star,
  type LucideIcon,
} from "lucide-react";

const statsQuery = queryOptions({
  queryKey: ["live"],
  queryFn: () => getLiveStats(),
  staleTime: 25_000,
  refetchInterval: 30_000,
});

export const Route = createFileRoute("/")({
  head: () => ({ meta: brandMeta(`${BRAND.name} — Steal a Brainrot live tracker`) }),
  loader: ({ context }) => context.queryClient.ensureQueryData(statsQuery),
  component: Home,
});

const fmt = (n: number | null) => (n == null ? "—" : n.toLocaleString("en-US"));

type Tab = "codex" | "mutations" | "updates" | "database" | "base" | "trade" | "report" | "sammy";

const TABS: { id: Tab; icon: LucideIcon; label: string; description: string }[] = [
  { id: "codex", icon: BookOpen, label: "Brainrot Codex", description: "Search the roster" },
  { id: "mutations", icon: Dna, label: "Mutation & Trait Lab", description: "Build income combinations" },
  { id: "updates", icon: History, label: "Update log", description: "Browse game updates" },
  { id: "database", icon: Database, label: "Drops & recipes", description: "Lucky Blocks and machines" },
  { id: "base", icon: Wallet, label: "Base yield", description: "Calculate base income" },
  { id: "trade", icon: ArrowLeftRight, label: "Trade lab", description: "Compare trades" },
  { id: "report", icon: Flag, label: "Feedback", description: "Report or suggest" },
  { id: "sammy", icon: Users, label: "Sammy & the game", description: "Game information" },
];

function Countdown({ label, target }: { label: string; target: Date }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const interval = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(interval);
  }, []);

  const seconds = now == null ? 0 : Math.max(0, Math.floor((target.getTime() - now) / 1000));
  const parts = [
    ["d", Math.floor(seconds / 86400)],
    ["h", Math.floor((seconds % 86400) / 3600)],
    ["m", Math.floor((seconds % 3600) / 60)],
    ["s", seconds % 60],
  ] as const;

  return (
    <div className="rounded-2xl border border-border bg-card/70 px-4 py-4 sm:px-5">
      <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground"><CalendarClock className="h-4 w-4 text-primary" />{label}</div>
      <div className="mt-3 grid grid-cols-4 gap-2">
        {parts.map(([unit, value]) => (
          <div key={unit} className="rounded-xl bg-secondary/70 px-2 py-2 text-center">
            <div className="font-mono text-xl font-black tabular-nums sm:text-2xl">{now == null ? "--" : String(value).padStart(2, "0")}</div>
            <div className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground">{unit}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ThemeToggle() {
  const [light, setLight] = useState(false);
  useEffect(() => setLight(document.documentElement.classList.contains("light")), []);

  const flip = () => {
    const next = !light;
    setLight(next);
    document.documentElement.classList.toggle("light", next);
    document.documentElement.classList.toggle("dark", !next);
    try {
      window.localStorage.setItem("theme", next ? "light" : "dark");
    } catch {
      // Theme still changes for this session when storage is unavailable.
    }
  };

  return (
    <Button variant="ghost" size="icon" onClick={flip} aria-label={light ? "Switch to dark theme" : "Switch to light theme"} title={light ? "Dark theme" : "Light theme"}>
      {light ? <Moon /> : <Sun />}
    </Button>
  );
}

function Home() {
  const { data } = useSuspenseQuery(statsQuery);
  const [hydrated, setHydrated] = useState(false);
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState<Tab>("updates");
  const [mutationUnitName, setMutationUnitName] = useState("");

  useEffect(() => setHydrated(true), []);

  const live = hydrated ? data : null;
  const filteredUpdates = useMemo(
    () => UPDATES.filter((update) => `${update.title} ${update.items.join(" ")} ${update.n}`.toLocaleLowerCase().includes(query.toLocaleLowerCase())),
    [query],
  );
  const nextUpdate = useMemo(() => nextET(6, 15), []);
  const nextTaco = useMemo(() => nextET(2, 18), []);
  const latest = UPDATES[0];

  function goToAsk() {
    document.getElementById("ask-sammy")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function openMutationLab(unitName = "") {
    setMutationUnitName(unitName);
    setTab("mutations");
    window.requestAnimationFrame(() => document.getElementById("tracker-sections")?.scrollIntoView({ behavior: "smooth", block: "start" }));
  }

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-background text-foreground">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[520px] bg-grid" />
      <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 h-px neon-edge" />

      <div className="sticky top-0 z-30 border-b border-border bg-background/90 px-4 backdrop-blur-xl sm:px-5">
        <header className="mx-auto flex max-w-6xl items-center justify-between gap-3 py-3">
          <button type="button" onClick={goToAsk} className="flex min-w-0 items-center gap-2 text-left text-base font-bold tracking-tight">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-primary/30 bg-primary/10 text-primary"><Zap className="h-5 w-5" /></span>
            <span className="truncate font-display text-sm sm:text-base">{BRAND.name}</span>
          </button>
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <Button variant="ghost" size="sm" onClick={goToAsk} className="gap-1.5"><Bot className="h-4 w-4" /><span className="hidden sm:inline">Ask Sammy</span></Button>
            <ThemeToggle />
            <Button asChild size="sm"><a href={GAME.url} target="_blank" rel="noreferrer">Play <ArrowUpRight /></a></Button>
          </div>
        </header>
      </div>

      <main className="relative mx-auto max-w-6xl space-y-8 px-4 pb-16 pt-5 sm:px-5 sm:pt-7">
        {/* AI is the homepage hero and stays above every tracker section. */}
        <section id="ask-sammy" className="scroll-mt-24 space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.18em] text-primary"><span className="h-1.5 w-1.5 animate-pulse rounded-full bg-primary" /> Your SAB co-pilot</div>
              <h1 className="mt-1 text-3xl font-black tracking-tight sm:text-4xl">Ask Sammy anything.</h1>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">Identify Brainrots, check incomes, discover Lucky Block drops, solve riddles and explore game updates.</p>
            </div>
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-primary/25 bg-primary/5 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-primary"><Bot className="h-3.5 w-3.5" /> Ask Sammy AI</span>
          </div>
          <div className="rounded-3xl border border-primary/20 bg-gradient-to-br from-primary/10 via-card to-card p-2 shadow-[0_14px_55px_hsl(var(--primary)/0.07)] sm:p-3">
            <AskPanel />
          </div>
        </section>

        {/* Compact live stats come after the primary AI experience. */}
        <section aria-label="Live game statistics" className="grid gap-3 sm:grid-cols-3">
          <div className="surface rounded-2xl p-4">
            <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-muted-foreground"><Activity className="h-4 w-4 text-primary" />Players online</div>
            <div className="mt-2 font-mono text-3xl font-black tabular-nums">{fmt(live?.playing ?? null)}</div>
            {live?.error && <p className="mt-1 text-xs text-destructive">{live.error}</p>}
          </div>
          <div className="surface rounded-2xl p-4">
            <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-muted-foreground"><Eye className="h-4 w-4 text-primary" />Total visits</div>
            <div className="mt-2 font-mono text-3xl font-black tabular-nums">{fmt(live?.visits ?? null)}</div>
            <p className="mt-1 text-[10px] text-muted-foreground">Live game statistic</p>
          </div>
          <div className="surface rounded-2xl p-4">
            <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-muted-foreground"><Star className="h-4 w-4 text-primary" />Favorites</div>
            <div className="mt-2 font-mono text-3xl font-black tabular-nums">{fmt(live?.favorites ?? null)}</div>
            <p className="mt-1 text-[10px] text-muted-foreground">{live?.updated ? `Game data updated ${new Date(live.updated).toLocaleString()}` : "Last update unavailable"}</p>
          </div>
        </section>

        <section className="grid gap-3 md:grid-cols-2" aria-label="Event countdowns">
          <Countdown label="Next Saturday update + Admin Abuse · 3 PM ET" target={nextUpdate} />
          <Countdown label="Taco Tuesday Admin Abuse · 6 PM ET" target={nextTaco} />
        </section>

        {latest && (
          <section className="surface rounded-2xl p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.16em] text-primary"><span className="rounded-full bg-primary px-2 py-1 text-[9px] text-primary-foreground">Latest</span> Update #{latest.n} · {latest.date}</div>
              <button type="button" onClick={() => setTab("updates")} className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline">All updates <ArrowUpRight className="h-3.5 w-3.5" /></button>
            </div>
            <h2 className="mt-2 text-xl font-black tracking-tight">{latest.title}</h2>
            <ul className="mt-3 grid gap-2 text-sm text-muted-foreground sm:grid-cols-2">
              {latest.items.slice(0, 6).map((item) => <li key={item} className="flex gap-2"><span className="text-primary">▸</span><span>{item}</span></li>)}
            </ul>
          </section>
        )}

        <IncomingPanel />

        <section id="tracker-sections" className="scroll-mt-24 space-y-4">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-primary">Explore the tracker</p>
              <h2 className="text-2xl font-black tracking-tight">Everything else, right below.</h2>
            </div>
            <p className="text-xs text-muted-foreground">Choose a section to explore the game database.</p>
          </div>

          <nav aria-label="Tracker sections" className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {TABS.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  type="button"
                  key={item.id}
                  aria-pressed={active}
                  onClick={() => setTab(item.id)}
                  className={`group flex min-h-[76px] min-w-0 items-center gap-3 rounded-2xl border p-3 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:p-4 ${active ? "border-primary/45 bg-primary/10 shadow-sm" : "border-border bg-card/70 hover:border-primary/30 hover:bg-secondary/60"}`}
                >
                  <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${active ? "bg-primary text-primary-foreground" : "bg-secondary text-primary group-hover:bg-primary/10"}`}><Icon className="h-4 w-4" /></span>
                  <span className="min-w-0"><span className={`block truncate text-xs font-extrabold sm:text-sm ${active ? "text-primary" : "text-foreground"}`}>{item.label}</span><span className="mt-0.5 block truncate text-[10px] text-muted-foreground">{item.description}</span></span>
                </button>
              );
            })}
          </nav>

          <div className="min-h-[240px]">
            {tab === "updates" && (
              <section className="space-y-3">
                <label className="relative block"><span className="sr-only">Search updates</span><History className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><input value={query} onChange={(event) => setQuery(event.currentTarget.value)} placeholder="Search updates, Brainrots and events..." className="h-12 w-full rounded-2xl border border-input bg-card pl-11 pr-4 text-sm outline-none transition focus:border-primary" /></label>
                {filteredUpdates.map((update) => (
                  <article key={update.n} className="surface rounded-2xl p-4 sm:p-5">
                    <div className="flex flex-wrap items-baseline justify-between gap-2"><h3 className="font-bold"><span className="mr-2 font-mono text-primary">#{update.n}</span>{update.title}</h3><span className="text-xs text-muted-foreground">{update.date}</span></div>
                    <ul className="mt-2 grid gap-1 text-sm leading-relaxed text-muted-foreground sm:grid-cols-2">{update.items.map((item) => <li key={item}>• {item}</li>)}</ul>
                  </article>
                ))}
                {filteredUpdates.length === 0 && <p className="rounded-2xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">No updates match that search.</p>}
              </section>
            )}

            {tab === "codex" && <CodexPanel onOpenMutationLab={openMutationLab} />}
            {tab === "mutations" && <MutationLabPanel initialUnitName={mutationUnitName} />}
            {tab === "base" && <BasePanel />}
            {tab === "trade" && <TradePanel />}
            {tab === "report" && <FeedbackPanel />}
            {tab === "database" && <DatabasePanel />}
            {tab === "sammy" && (
              <section className="grid gap-3 sm:grid-cols-2">
                <div className="surface rounded-2xl p-5">
                  <h3 className="text-lg font-black">{SAMMY.display} (@{SAMMY.handle})</h3>
                  <a className="mt-1 inline-block text-sm font-semibold text-primary hover:underline" href={`https://www.roblox.com/users/${SAMMY.userId}/profile`} target="_blank" rel="noreferrer">Roblox profile ↗</a>
                  <ul className="mt-4 space-y-2 text-sm leading-relaxed text-muted-foreground">{SAMMY.facts.map((fact) => <li key={fact}>• {fact}</li>)}</ul>
                </div>
                <div className="surface rounded-2xl p-5">
                  <h3 className="text-lg font-black">{GAME.name}</h3>
                  <ul className="mt-4 space-y-2 text-sm leading-relaxed text-muted-foreground">{SAMMY.gameFacts.map((fact) => <li key={fact}>• {fact}</li>)}</ul>
                  <div className="mt-4 space-y-1 rounded-xl bg-secondary/70 p-3 font-mono text-[11px] text-muted-foreground"><div>Place ID: {GAME.placeId}</div><div>Universe ID: {GAME.universeId}</div><div>Group: {GAME.groupName} ({GAME.groupId})</div></div>
                  <p className="mt-3 text-xs text-muted-foreground">Only the game with these IDs is official—anything else is a copy.</p>
                </div>
              </section>
            )}
          </div>
        </section>
      </main>

      <footer className="border-t border-border px-4 py-7 text-center text-xs text-muted-foreground">{BRAND.name} · fan-made, not affiliated with Roblox or {GAME.groupName}</footer>
    </div>
  );
}

function IncomingPanel() {
  const ask = useServerFn(askGemini);
  const [output, setOutput] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function check() {
    setLoading(true);
    setOutput(null);
    try {
      const result = await ask({ data: { prompt: "What is the next upcoming Steal a Brainrot update or event, and what is leaked or announced for it?" } });
      setOutput(result.error ?? result.text ?? "No update information came back. Please try again.");
    } catch {
      setOutput("Couldn't check live news right now. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="surface rounded-2xl p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><p className="text-[10px] font-bold uppercase tracking-[0.16em] text-primary">What's next?</p><h2 className="mt-1 text-lg font-black">Incoming updates</h2></div>
        <Button variant="secondary" size="sm" disabled={loading} onClick={check}>{loading ? "Checking..." : "Check live news"}</Button>
      </div>
      <ul className="mt-3 divide-y divide-border">
        {DB.upcoming.map((item) => (
          <li key={`${item.when}-${item.event}`} className="grid gap-1 py-3 text-sm sm:grid-cols-[190px_1fr]">
            <span className="font-semibold">{item.when}</span>
            <span className="text-muted-foreground">{item.event}<span className={`ml-2 inline-flex rounded-full px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide ${item.status === "unconfirmed" ? "bg-amber-500/10 text-amber-500" : item.status === "expected" ? "bg-secondary text-muted-foreground" : "bg-primary/10 text-primary"}`}>{item.status}</span></span>
          </li>
        ))}
      </ul>
      {output && <div className="mt-3 whitespace-pre-wrap rounded-xl border border-border bg-background p-3 text-sm leading-relaxed">{output}</div>}
    </section>
  );
}
