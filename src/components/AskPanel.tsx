import { useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Bot, Check, Copy, Send, LoaderCircle, Puzzle, Zap, MessageSquare, Trash2, ArrowRight, Flag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { askGemini, submitAnswerCorrection } from "@/lib/game.functions";
import { quickAnswer, solveKnownRiddle, type RiddleResult } from "@/lib/quick-answers";
import { guard, RepeatTracker } from "@/lib/abuse-guard";
import { saveCorrectionReceipt } from "@/lib/correction-receipts";
import { CorrectionSuggestions } from "./CorrectionSuggestions";

export function AskPanel() {
  const ask = useServerFn(askGemini);
  const submit = useServerFn(submitAnswerCorrection);
  const tracker = useRef(new RepeatTracker());
  const [mode, setMode] = useState<"riddle" | "ask">("riddle");
  const [view, setView] = useState<"solve" | "suggestions">("solve");
  const [prompt, setPrompt] = useState("");
  const [answeredQuestion, setAnsweredQuestion] = useState("");
  const [out, setOut] = useState<string | null>(null);
  const [clues, setClues] = useState<RiddleResult["clues"]>([]);
  const [source, setSource] = useState("");
  const [elapsed, setElapsed] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [history, setHistory] = useState<{ role: "user" | "assistant"; content: string }[]>([]);
  const [correcting, setCorrecting] = useState(false);
  const [correction, setCorrection] = useState("");
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  async function run(text = prompt) {
    const question = text.trim();
    if (!question || loading) return;
    const start = performance.now();
    setOut(null); setClues([]); setNotice(null); setCorrecting(false); setCopied(false); setAnsweredQuestion(question); setElapsed(null);
    const refused = guard(question, tracker.current, "browser");
    if (refused) { setOut(refused); setSource(""); return; }
    const riddle = solveKnownRiddle(question);
    const local = riddle?.answer ?? (mode === "ask" ? quickAnswer(question) : null);
    if (local) {
      setOut(local); setClues(riddle?.clues ?? []); setSource("Known facts"); setElapsed(Math.round(performance.now() - start));
      setHistory((old) => [...old, { role: "user", content: question }, { role: "assistant", content: local }].slice(-6) as typeof old);
      return;
    }
    setLoading(true); setSource("Checking sources");
    try {
      const result = await ask({ data: { prompt: mode === "riddle" ? `Solve this riddle. Return only the lowercase answer token in clue order; do not guess unknown clues: ${question}` : question, ...(mode === "ask" ? { history } : {}) } });
      const answer = result.error ?? result.text ?? "No answer returned. Try again.";
      setOut(answer); setSource(result.error ? "Unavailable" : "Sammy AI");
      setHistory((old) => [...old, { role: "user", content: question }, { role: "assistant", content: answer }].slice(-6) as typeof old);
    } catch { setOut("Couldn't reach Sammy. Try again."); setSource("Unavailable"); }
    finally { setLoading(false); setElapsed(Math.round(performance.now() - start)); }
  }
  const presets = mode === "riddle" ? ["my name cat name and favorite tacos", "my name kitsunes money per sec and dug dug dug reskin new", "favorite brainrot and my name"] : ["What is Meowl's income?", "Any active codes?", "What's the newest update?"];
  return <section className="min-w-0 space-y-5 py-4">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-3"><Puzzle className="h-7 w-7 text-primary" /><div><h2 className="text-xl font-bold">Riddler</h2><span className="text-xs text-muted-foreground">Sammy AI</span></div></div>
      <Button variant={view === "suggestions" ? "secondary" : "ghost"} size="sm" onClick={() => setView(view === "solve" ? "suggestions" : "solve")}><MessageSquare />{view === "solve" ? "My corrections" : "Back to Riddler"}</Button>
    </div>
    {view === "suggestions" ? <CorrectionSuggestions /> : <>
      <div className="flex gap-1 border-b border-border pb-2" role="group" aria-label="Answer mode">
        <Button variant={mode === "riddle" ? "secondary" : "ghost"} size="sm" aria-pressed={mode === "riddle"} onClick={() => setMode("riddle")}><Puzzle />Riddle</Button>
        <Button variant={mode === "ask" ? "secondary" : "ghost"} size="sm" aria-pressed={mode === "ask"} onClick={() => setMode("ask")}><Bot />Ask Sammy</Button>
      </div>
      <div className="relative">
        <textarea aria-label="Your question" value={prompt} onChange={(e) => setPrompt(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); void run(); } }} rows={4} className="w-full resize-y rounded-lg border border-input bg-card px-4 pb-16 pt-4 text-base outline-none focus:border-primary" placeholder={mode === "riddle" ? "Paste your riddle…" : "Ask Sammy…"} />
        <Button className="absolute bottom-4 right-3" disabled={loading || !prompt.trim()} onClick={() => void run()}>{loading ? <LoaderCircle className="animate-spin" /> : <Send />}{loading ? "Checking…" : mode === "riddle" ? "Solve riddle" : "Ask Sammy"}</Button>
      </div>
      <div className="flex flex-wrap gap-2">{presets.map((text, i) => <Button key={text} variant="outline" size="sm" disabled={loading} className="h-auto max-w-full whitespace-normal text-left" onClick={() => { setPrompt(text); void run(text); }}><ArrowRight className="shrink-0" />{mode === "riddle" ? ["Name + cat + tacos", "Name + income + reskin", "Favorite + name"][i] : text}</Button>)}</div>
      {(out || loading) && <section aria-live="polite" className="min-w-0 border-y border-border py-5">
        <div className="mb-3 flex items-center justify-between gap-3"><span className="flex items-center gap-2 text-xs text-muted-foreground"><Zap className="h-4 w-4 text-success" />{source}{elapsed !== null && <span className="font-mono">{elapsed < 1000 ? `${elapsed} ms` : `${(elapsed / 1000).toFixed(1)} s`}</span>}</span>
          <Button variant="ghost" size="icon" disabled={!out} aria-label={copied ? "Answer copied" : "Copy answer"} title="Copy answer" onClick={async () => { if (!out) return; try { await navigator.clipboard.writeText(out); setCopied(true); } catch { setNotice("Couldn't copy. Try selecting the answer."); } }}>{copied ? <Check /> : <Copy />}</Button>
        </div>
        <div data-testid="riddle-answer" className={`whitespace-pre-wrap break-all leading-relaxed ${mode === "riddle" ? "font-mono text-xl font-semibold text-primary" : "text-base"}`}>{loading ? "Checking the clues…" : out}</div>
        {!!clues.length && <ol className="mt-5 divide-y divide-border">{clues.map((item, index) => <li key={`${index}-${item.clue}`} className="grid grid-cols-[20px_1fr] gap-x-3 py-2 text-sm"><span className="font-mono text-muted-foreground">{index + 1}</span><div className="min-w-0"><p className="break-words text-muted-foreground">{item.clue}</p><p className="break-all font-mono">{item.answer}</p></div></li>)}</ol>}
      </section>}
      {out && <div className="space-y-3">
        <div className="flex flex-wrap justify-between gap-2"><Button variant="ghost" size="sm" onClick={() => { setCorrecting(!correcting); setNotice(null); }}><Flag />Suggest a correction</Button><Button variant="ghost" size="icon" title="Clear conversation" aria-label="Clear conversation" disabled={loading} onClick={() => { setHistory([]); setOut(null); setClues([]); }}><Trash2 /></Button></div>
        {correcting && <div className="space-y-3 border-l-2 border-primary pl-4"><label htmlFor="corrected-answer" className="text-sm font-medium">Correct answer</label><textarea id="corrected-answer" value={correction} onChange={(e) => setCorrection(e.target.value)} rows={2} maxLength={2000} className="w-full rounded-lg border border-input bg-background p-3" /><Button disabled={saving || correction.trim().length < 2} onClick={async () => { setSaving(true); setNotice(null); try { const result = await submit({ data: { question: answeredQuestion, suggestedAnswer: correction } }); if (result.ok && "receipt" in result && result.receipt) { saveCorrectionReceipt({ ...result.receipt, question: answeredQuestion, answer: correction.trim() }); setCorrecting(false); setCorrection(""); setNotice("Saved · pending review"); } else setNotice(result.error); } catch { setNotice("Couldn't save your correction. Try again."); } finally { setSaving(false); } }}><Send />{saving ? "Saving…" : "Submit correction"}</Button></div>}
        {notice && <p role="status" className="text-sm text-muted-foreground">{notice}</p>}
      </div>}
    </>}
  </section>;
}