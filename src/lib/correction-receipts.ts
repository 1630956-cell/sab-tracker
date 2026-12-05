export type CorrectionReceipt = { id: string; question: string; answer: string; status: string; createdAt: string };
const STORAGE_KEY = "sammy.correction-receipts.v1";
export function validReceiptIds(input: unknown): string[] {
  if (!Array.isArray(input)) return [];
  return [...new Set(input.filter((id): id is string => typeof id === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)))].slice(0, 50);
}
export function readCorrectionReceipts(): CorrectionReceipt[] {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    if (!Array.isArray(raw)) return [];
    return raw.filter((row): row is CorrectionReceipt => row && typeof row === "object" && validReceiptIds([row.id]).length === 1 && [row.question, row.answer, row.status, row.createdAt].every((value) => typeof value === "string")).slice(0, 50);
  } catch { return []; }
}
export function saveCorrectionReceipt(receipt: CorrectionReceipt): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([receipt, ...readCorrectionReceipts().filter((row) => row.id !== receipt.id)].slice(0, 50)));
    window.dispatchEvent(new Event("correction-saved"));
  } catch { /* The server still holds the submission if browser storage is unavailable. */ }
}