import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { MessageSquare, RefreshCw, Inbox } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getCorrectionStatuses } from "@/lib/game.functions";
import { readCorrectionReceipts, saveCorrectionReceipt, type CorrectionReceipt } from "@/lib/correction-receipts";

export function CorrectionSuggestions() {
  const [receipts, setReceipts] = useState<CorrectionReceipt[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const refreshStatuses = useServerFn(getCorrectionStatuses);
  useEffect(() => {
    const load = () => setReceipts(readCorrectionReceipts());
    load();
    window.addEventListener("correction-saved", load);
    window.addEventListener("storage", load);
    return () => { window.removeEventListener("correction-saved", load); window.removeEventListener("storage", load); };
  }, []);
  async function refresh() {
    setBusy(true); setError(null);
    try {
      const result = await refreshStatuses({ data: { ids: receipts.map((row) => row.id) } });
      setError(result.error);
      for (const receipt of receipts) {
        const status = result.rows.find((row) => row.id === receipt.id)?.status;
        if (status) saveCorrectionReceipt({ ...receipt, status });
      }
    } catch { setError("Couldn't refresh review status. Try again."); }
    finally { setBusy(false); }
  }
  return <section className="space-y-4 py-3">
    <div className="flex items-center justify-between gap-3">
      <h3 className="flex items-center gap-2 font-semibold"><MessageSquare className="h-4 w-4 text-primary" />My corrections <span className="font-mono text-xs text-muted-foreground">{receipts.length}</span></h3>
      <Button variant="ghost" size="icon" aria-label="Refresh correction statuses" title="Refresh review status" disabled={busy || !receipts.length} onClick={refresh}><RefreshCw className={busy ? "animate-spin" : ""} /></Button>
    </div>
    {!receipts.length && <div className="flex items-center gap-3 border-y border-border py-6 text-sm text-muted-foreground"><Inbox className="h-6 w-6 shrink-0" /><p>No saved submissions on this browser.</p></div>}
    <ul className="divide-y divide-border">{receipts.map((row) => <li key={row.id} className="space-y-2 py-4">
      <div className="flex items-start justify-between gap-3"><p className="break-words text-sm font-medium">{row.question}</p><span className={`shrink-0 rounded px-2 py-1 text-xs ${row.status === "approved" ? "bg-success/10 text-success" : "bg-secondary text-muted-foreground"}`}>{row.status === "pending" ? "Pending review" : row.status}</span></div>
      <p className="break-words font-mono text-sm text-primary">{row.answer}</p>
      <p className="text-xs text-muted-foreground">{new Date(row.createdAt).toLocaleString()}</p>
    </li>)}</ul>
    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
  </section>;
}