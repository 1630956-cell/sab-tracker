import { describe, expect, it } from "vitest";
import { validReceiptIds } from "./correction-receipts";
describe("private correction receipts", () => {
  it("only permits random UUID receipt identifiers, never query filters", () => {
    expect(validReceiptIds(["*", "pending", "123", "11111111-1111-4111-8111-111111111111"])).toEqual(["11111111-1111-4111-8111-111111111111"]);
  });
  it("rejects unbounded or absent receipt lists", () => {
    expect(validReceiptIds(undefined)).toEqual([]);
    expect(validReceiptIds(Array.from({ length: 60 }, (_, i) => `${String(i).padStart(8, "0")}-1111-4111-8111-111111111111`))).toHaveLength(50);
  });
});