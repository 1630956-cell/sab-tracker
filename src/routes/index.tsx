import { createFileRoute } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useMemo, useState } from "react";
import { BRAND, brandMeta } from "@/lib/brand";
import { GAME, SAMMY, UPDATES, nextET } from "@/lib/game-data";
import { askGemini, getLiveStats, submitAnswerCorrection } from "@/lib/game.functions";
import { DatabasePanel } from "@/components/DatabasePanel";
import { DB } from "@/lib/brainrot-db";
import { CodexPanel } from "@/components/CodexPanel";
import { BasePanel } from "@/components/BasePanel";
import { TradePanel } from "@/components/TradePanel";
import { FeedbackPanel } from "@/components/FeedbackPanel";
import { Button } from "@/components/ui/button";
import { Activity, ArrowUpRight, BookOpen, Bot, CalendarClock, Check, Copy, Database, Dna, Flag, History, LoaderCircle, Moon, Send, Sun, Users, Wallet, Zap, Star, Eye, ArrowLeftRight, Trash2 } from "lucide-react";


const statsQuery = queryOptions({ queryKey: ["live"], queryFn: () => getLiveStats(), staleTime: 25_000, refetchInterval: 30_000 });

export const Route = createFileRoute("/")({
  head: () => ({ meta: brandMeta(`${BRAND.name} — Steal a Brainrot live tracker`) }),
  loader: ({ context }) => context.queryClient.ensureQueryData(statsQuery),
  component: Home,
});

const fmt = (n: number | null) => (n == null ? "—" : n.toLocaleString("en-US"));

function Countdown({ label, target }: { label: string; target: Date }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => { setNow(Date.now()); const i = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(i); }, []);
  const s = now == null ? 0 : Math.max(0, Math.floor((target.getTime() - now) / 1000));
  const parts = [["d", Math.floor(s / 86400)], ["h", Math.floor((s % 86400) / 3600)], ["m", Math.floor((s % 3600) / 60)], ["s", s % 60]] as const;
  return (
    <div className="countdown-strip px-5 py-4">
      <div className="flex items-center gap-2 text-xs text-muted-foreground"><CalendarClock className="h-4 w-4 text-primary" />{label}</div>
      <div className="mt-3 flex gap-2">
        {parts.map(([u, v]) => (
          <div key={u} className="flex flex-1 items-baseline justify-center gap-1 border-r border-border px-1 last:border-r-0">
            <div className="font-mono text-2xl font-bold tabular-nums text-foreground">{now == null ? "--" : String(v).padStart(2, "0")}</div>
            <div className="text-[10px] uppercase tracking-widest text-muted-foreground">{u}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ThemeToggle() {
  const [light, setLight] = useState(false);
  useEffect(() => { setLight(document.documentElement.classList.contains("light")); }, []);
  const flip = () => {
    const next = !light; setLight(next);
    const el = document.documentElement;
    el.classList.toggle("light", next); el.classList.toggle("dark", !next);
    try { localStorage.setItem("theme", next ? "light" : "dark"); } catch { /* ignore */ }
  };
  return (
    <Button variant="ghost" size="icon" onClick={flip} aria-label={light ? "Switch to black theme" : "Switch to white theme"} title={light ? "Dark theme" : "Light theme"}>
      {light ? <Moon /> : <Sun />}
    </Button>
  );
}

const TABS = [
  { id: "updates", icon: History, label: "Update log" },
  { id: "codex", icon: BookOpen, label: "Brainrot Codex" },
  { id: "base", icon: Wallet, label: "Base yield" },
  { id: "trade", icon: ArrowLeftRight, label: "Trade lab" },
  { id: "report", icon: Flag, label: "Report / suggest" },
  { id: "database", icon: Database, label: "Database" },
  { id: "sammy", icon: Users, label: "Sammy & the game" },
  { id: "ask", icon: Bot, label: "Ask AI" },
] as const;
type Tab = (typeof TABS)[number]["id"];

function Home() {
  const { data } = useSuspenseQuery(statsQuery);
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => { setHydrated(true); }, []);
  const live = hydrated ? data : null;
  const [q, setQ] = useState("");
  const [tab, setTab] = useState<Tab>("updates");
  const list = useMemo(() => UPDATES.filter((u) => (u.title + u.items.join(" ") + u.n).toLowerCase().includes(q.toLowerCase())), [q]);
  const nextUpdate = useMemo(() => nextET(6, 15), []);
  const nextTaco = useMemo(() => nextET(2, 18), []);
  const latest = UPDATES[0];
  const newBros = DB.bros.filter((b) => b.income.startsWith("New"));
  const newest = DB.mutations[DB.mutations.length - 1];

  if (!latest || !newest) return null;

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-background text-foreground">
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[520px] bg-grid" />
      <div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 h-px neon-edge" />

      <div className="sticky top-0 z-20 border-b border-border bg-background/95 px-4 backdrop-blur-xl sm:px-5">
      <header className="mx-auto flex max-w-5xl items-center justify-between py-3">
        <div className="flex items-center gap-2 text-base font-bold tracking-tight">
          <span className="grid h-9 w-9 place-items-center rounded-lg border border-primary/30 bg-primary/10 text-primary"><Zap className="h-5 w-5" /></span>
          <span className="font-display text-sm sm:text-base">{BRAND.name}</span>
        </div>
        <div className="flex items-center gap-2">
        <ThemeToggle />
        <Button asChild size="sm"><a href={GAME.url} target="_blank" rel="noreferrer">Play <ArrowUpRight /></a></Button>
        </div>
      </header>
      </div>

      <main className="relative mx-auto max-w-5xl space-y-5 px-4 pb-16 pt-6 sm:px-5">
        <section className="animate-fade-up border-b border-border pb-6">
          <div className="mb-5 flex items-center justify-between gap-3">
            <div><p className="text-xs text-primary">{GAME.name}</p><h1 className="mt-1 text-2xl font-bold">Live overview</h1></div>
            <span className="inline-flex items-center gap-2 rounded-md border border-success/25 bg-success/10 px-2.5 py-1.5 text-xs text-success"><span className="h-1.5 w-1.5 animate-pulse rounded-full bg-success" />Live</span>
          </div>
          <div className="grid gap-6 md:grid-cols-[1.1fr_1fr]">
            <div><div className="flex items-center gap-2 text-xs text-muted-foreground"><Activity className="h-4 w-4" />Players online</div>
              <div className="mt-2 min-h-12 break-all font-mono text-4xl font-bold tabular-nums text-foreground sm:text-5xl">{fmt(live?.playing ?? null)}</div>
              {live?.error && <p className="mt-2 text-sm text-destructive">{live.error}</p>}
            </div>
            <div className="grid grid-cols-2 gap-x-5 gap-y-4 border-t border-border pt-4 md:border-l md:border-t-0 md:pl-6 md:pt-0">
              {[{ label: "Total visits", value: fmt(live?.visits ?? null), icon: Eye }, { label: "Favorites", value: fmt(live?.favorites ?? null), icon: Star }].map(({ label, value, icon: StatIcon }) => {
                return <div key={label}><div className="flex items-center gap-1.5 text-xs text-muted-foreground"><StatIcon className="h-3.5 w-3.5 text-primary" />{label}</div><div className="mt-1 font-mono text-lg font-semibold tabular-nums">{value}</div></div>;
              })}
              <div className="col-span-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground"><CalendarClock className="h-3.5 w-3.5" /><span>Last game update</span><span className="text-foreground">{live?.updated ? new Date(live.updated).toLocaleString() : "—"}</span></div>
            </div>
          </div>
        </section>

        <section className="grid divide-y divide-border border-y border-border sm:grid-cols-2 sm:divide-x sm:divide-y-0">
          <Countdown label="Next Saturday update + Admin Abuse · 3 PM ET" target={nextUpdate} />
          <Countdown label="Taco Tuesday Admin Abuse · 6 PM ET" target={nextTaco} />
        </section>

        <section className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
          <div className="min-w-0 border-l-2 border-primary py-2 pl-5 pr-3">
            
            <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-primary-glow">
              <span className="rounded bg-gradient-brand px-1.5 py-0.5 text-[10px] font-bold text-primary-foreground">NEW</span>
              Update #{latest.n} · {latest.date}
            </div>
            <h2 className="mt-2 font-display text-2xl font-bold">{latest.title}</h2>
            <ul className="mt-3 grid gap-1.5 text-sm text-muted-foreground">{latest.items.map((i) => <li key={i} className="flex gap-2"><span className="text-primary-glow">▸</span>{i}</li>)}</ul>
          </div>
          <div className="min-w-0 border-l-2 border-border py-2 pl-5">
            <div className="flex items-center gap-2 text-xs text-muted-foreground"><Dna className="h-4 w-4" />Newest mutation</div>
            <div className="mt-1 text-3xl font-bold text-gradient">{newest.name}</div>
            <div className="text-sm text-muted-foreground">{newest.note.split(" · ")[0]}</div>
            <div className="mt-4 text-xs uppercase tracking-wider text-muted-foreground">New Bros recipes</div>
            <ul className="mt-2 space-y-2 text-sm">
              {newBros.map((b) => (
                <li key={b.name} className="rounded-lg bg-secondary px-3 py-2">
                  <div className="font-medium">{b.name}</div>
                  <div className="text-xs text-muted-foreground">{b.recipe}</div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <IncomingPanel />

        <nav aria-label="Tracker sections" className="tracker-tabs flex gap-1 overflow-x-auto border-b border-border pb-1">
          {TABS.map((t) => (
            <Button key={t.id} variant="ghost" aria-pressed={tab === t.id} onClick={() => setTab(t.id)} className={`shrink-0 rounded-md px-3 text-xs ${tab === t.id ? "bg-primary/10 text-primary" : "text-muted-foreground"}`}><t.icon className="h-4 w-4" />{t.label}</Button>
          ))}
        </nav>

        {tab === "updates" && (
          <section className="space-y-3">
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search updates, Brainrots, events…" className="w-full rounded-xl border border-input bg-card px-4 py-3 text-sm outline-none focus:border-primary" />
            {list.map((u) => (
              <article key={u.n} className="surface animate-rise p-5">
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="font-semibold"><span className="mr-2 font-mono text-primary-glow">#{u.n}</span>{u.title}</h3>
                  <span className="shrink-0 text-xs text-muted-foreground">{u.date}</span>
                </div>
                <ul className="mt-2 space-y-0.5 text-sm text-muted-foreground">{u.items.map((i) => <li key={i}>• {i}</li>)}</ul>
              </article>
            ))}
            {list.length === 0 && <p className="text-sm text-muted-foreground">No matches.</p>}
          </section>
        )}

        {tab === "sammy" && (
          <section className="grid gap-4 sm:grid-cols-2">
            <div className="surface p-5">
              <h3 className="text-lg font-bold">{SAMMY.display} (@{SAMMY.handle})</h3>
              <a className="text-sm text-primary-glow" href={`https://www.roblox.com/users/${SAMMY.userId}/profile`} target="_blank" rel="noreferrer">Roblox profile ↗</a>
              <ul className="mt-3 space-y-1.5 text-sm text-muted-foreground">{SAMMY.facts.map((f) => <li key={f}>• {f}</li>)}</ul>
            </div>
            <div className="surface p-5">
              <h3 className="text-lg font-bold">{GAME.name}</h3>
              <ul className="mt-3 space-y-1.5 text-sm text-muted-foreground">{SAMMY.gameFacts.map((f) => <li key={f}>• {f}</li>)}</ul>
              <div className="mt-4 space-y-1 rounded-lg bg-secondary p-3 font-mono text-xs text-muted-foreground">
                <div>Place ID: {GAME.placeId}</div><div>Universe ID: {GAME.universeId}</div><div>Group: {GAME.groupName} ({GAME.groupId})</div>
              </div>
              <p className="mt-3 text-xs text-muted-foreground">Only the game with these IDs is official — anything else is a copy.</p>
            </div>
          </section>
        )}

        {tab === "codex" && <CodexPanel />}
        {tab === "base" && <BasePanel />}
        {tab === "trade" && <TradePanel />}
        {tab === "report" && <FeedbackPanel />}
        {tab === "database" && <DatabasePanel />}

        {tab === "ask" && <AskPanel />}
      </main>

      <footer className="border-t border-border py-6 text-center text-xs text-muted-foreground">
        {BRAND.name} · fan-made, not affiliated with Roblox or {GAME.groupName}
      </footer>
    </div>
  );
}

function AskPanel() {
  const ask = useServerFn(askGemini);
  const submitCorrection = useServerFn(submitAnswerCorrection);
  const [prompt, setPrompt] = useState("What is the newest Steal a Brainrot update and what did it add?");
  const [out, setOut] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [history, setHistory] = useState<{ role: "user" | "assistant"; content: string }[]>([]);
  const [showCorrection, setShowCorrection] = useState(false);
  const [correctedAnswer, setCorrectedAnswer] = useState("");
  const [correctionStatus, setCorrectionStatus] = useState<string | null>(null);
  const [savingCorrection, setSavingCorrection] = useState(false);
  const presets = ["What's the newest update?", "What events are coming next?", "Latest news about SpyderSammy", "When is the next update and what's leaked?", "Any active codes?"];
  async function run(p = prompt) {
    const question = p.trim();
    if (!question) { setOut("Please enter a question first."); return; }
    setLoading(true); setOut(null); setCorrectionStatus(null); setShowCorrection(false); setCorrectedAnswer("");
    try {
      const r = await ask({ data: { prompt: question, history } });
      const answer = r.error ?? r.text ?? "Sammy couldn't answer that. Please try again.";
      setOut(answer);
     setHistory((old) =>
  [
    ...old,
    { role: "user" as const, content: question },
    { role: "assistant" as const, content: answer },
  ].slice(-6)
);
    } catch {
      setOut("Couldn't reach Sammy right now. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }
  return (
    <section className="space-y-4 py-4">
      <div className="flex items-center gap-3"><div className="grid h-11 w-11 place-items-center rounded-lg border border-primary/25 bg-primary/10 text-primary"><Bot className="h-6 w-6" /></div><div><h2 className="text-lg font-semibold">Ask AI</h2><p className="text-xs text-muted-foreground">{GAME.name}</p></div></div>
      <div className="flex flex-wrap gap-2">{presets.map((p) => <Button key={p} variant="outline" size="sm" disabled={loading} onClick={() => { setPrompt(p); run(p); }} className="h-auto max-w-full whitespace-normal py-2 text-left">{p}</Button>)}</div>
      <textarea aria-label="Your question" value={prompt} onChange={(e) => setPrompt(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); if (!loading) void run(); } }} rows={3} className="w-full rounded-xl border border-input bg-background p-3 text-sm outline-none transition focus:border-primary" placeholder="Ask anything about Steal a Brainrot…" />
      <Button disabled={loading} onClick={() => run()}>{loading ? <LoaderCircle className="animate-spin" /> : <Send />}{loading ? "Thinking…" : "Ask AI"}</Button>
      {out && <div className="animate-rise border-l-2 border-primary bg-secondary/40 p-4"><div className="mb-3 flex items-center justify-between"><Bot className="h-4 w-4 text-primary" /><Button variant="ghost" size="icon" aria-label={copied ? "Answer copied" : "Copy answer"} title={copied ? "Copied" : "Copy answer"} onClick={async () => { try { await navigator.clipboard.writeText(out); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { setCopied(false); } }}>{copied ? <Check /> : <Copy />}</Button></div><div className="whitespace-pre-wrap break-words text-sm leading-7">{out}</div></div>}
      {out && <div className="space-y-2">
        <Button variant="link" size="sm" type="button" onClick={() => { setShowCorrection((value) => !value); setCorrectionStatus(null); }} className="text-xs text-muted-foreground underline">Suggest a correction</Button>
        {showCorrection && <div className="space-y-2 rounded-lg border border-border p-3">
          <textarea value={correctedAnswer} onChange={(e) => setCorrectedAnswer(e.target.value)} rows={2} maxLength={2000} className="w-full rounded-lg border border-input bg-background p-2 text-sm" placeholder="Enter the verified correct answer…" />
          <Button variant="secondary" size="sm" type="button" disabled={savingCorrection || correctedAnswer.trim().length < 2} onClick={async () => {
            setSavingCorrection(true); setCorrectionStatus(null);
            try {
              const result = await submitCorrection({ data: { question: prompt, suggestedAnswer: correctedAnswer } });
              setCorrectionStatus(result.ok ? "Correction submitted for review. It won't become a verified answer until approved." : result.error);
              if (result.ok) { setCorrectedAnswer(""); setShowCorrection(false); }
            } catch { setCorrectionStatus("Couldn't submit the correction. Please try again."); }
            finally { setSavingCorrection(false); }
          }} className="rounded-lg bg-secondary px-3 py-1.5 text-xs font-medium disabled:opacity-50">{savingCorrection ? "Submitting…" : "Submit correction"}</Button>
        </div>}
        {correctionStatus && <p className="text-xs text-muted-foreground">{correctionStatus}</p>}
      </div>}
      {history.length > 0 && <Button variant="ghost" size="sm" disabled={loading} type="button" onClick={() => { setHistory([]); setOut(null); setCorrectionStatus(null); }} className="text-xs text-muted-foreground underline"><Trash2 />Clear conversation</Button>}
    </section>
  );
}

function IncomingPanel() {
  const ask = useServerFn(askGemini);
  const [out, setOut] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  async function check() {
    setLoading(true); setOut(null);
    try {
      const r = await ask({ data: { prompt: "What is the next upcoming Steal a Brainrot update or event, and what is leaked or announced for it?" } });
      setOut(r.error ?? r.text ?? "No update information came back. Please try again.");
    } catch {
      setOut("Couldn't check live news right now. Please try again.");
    } finally {
      setLoading(false);
    }
  }
  return (
    <section className="border-y border-border py-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-bold">Incoming updates</h2>
        <Button variant="secondary" size="sm" disabled={loading} onClick={check} className="rounded-lg bg-secondary px-3 py-1.5 text-xs font-medium text-secondary-foreground transition hover:bg-accent disabled:opacity-50">{loading ? "Checking…" : "Check for live news"}</Button>
      </div>
      <ul className="mt-3 divide-y divide-border">
        {DB.upcoming.map((u) => (
          <li key={u.when + u.event} className="grid gap-1 py-2 text-sm sm:grid-cols-[200px_1fr]">
            <span className="font-medium">{u.when}</span>
            <span className="text-muted-foreground">
              {u.event}
              <span className={`ml-2 rounded px-1.5 py-0.5 text-[10px] uppercase tracking-wide ${u.status === "unconfirmed" ? "bg-destructive/15 text-destructive" : "bg-primary/15 text-primary"}`}>{u.status}</span>
            </span>
          </li>
        ))}
      </ul>
      {out && <div className="mt-3 whitespace-pre-wrap rounded-lg bg-background p-3 text-sm">{out}</div>}
    </section>
  );
}
