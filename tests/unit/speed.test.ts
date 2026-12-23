// Kept apart because mutation testing slows the code down and must skip these.
import { describe, expect, test } from "vitest";
import { checkList } from "../../src/core";
import { check, one } from "./helpers";

describe("large input", () => {
  test("20,000 lines in under one second", () => {
    const lines = Array.from({ length: 20_000 }, (_, i) => `${i + 1}. U65929PY2020PLN${String(i).padStart(6, "0")}`);
    const text = lines.join("\n");
    const start = performance.now();
    const report = checkList(text, 2026);
    expect(performance.now() - start).toBeLessThan(1000);
    expect(report.counts.all).toBe(20_000);
  });

  test.each([
    ["one long word", "A".repeat(100_000)],
    ["digits", "1".repeat(100_000)],
    ["spaces", " ".repeat(99_999) + "x"],
    ["short words", "AAA ".repeat(25_000)],
    ["short numbers", "111 ".repeat(25_000)],
    ["look-alikes", "OISB".repeat(25_000)],
    ["spaced look-alikes", "O I S B ".repeat(12_500)],
    ["nearly a CIN", "L17110MH1973PLC01978 ".repeat(4_762)],
    ["LLPINs", "AAA 1234 ".repeat(11_111)],
  ])("one 100,000-character line of %s", (_name, text) => {
    const start = performance.now();
    expect(check(text).length).toBeGreaterThan(0);
    expect(performance.now() - start).toBeLessThan(1000);
  });

  test("a huge unreadable line gives one result", () => expect(one("A".repeat(100_000)).status).toBe("invalid"));
});
