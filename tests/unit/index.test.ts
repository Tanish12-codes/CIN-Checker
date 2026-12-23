import { describe, expect, test } from "vitest";
import { checkList } from "../../src/core";
import { check, one } from "./helpers";

const A = "L17110MH1973PLC019786";

test("empty input gives an empty report", () => {
  const empty = { results: [], counts: { all: 0, valid: 0, check: 0, invalid: 0 } };
  expect(checkList("", 2026)).toEqual(empty);
  expect(checkList(" \n\t\n", 2026)).toEqual(empty);
});

test("counts add up", () => {
  expect(checkList(`${A}\n${A}\nBAA-1234\nAAA-123\nhello`, 2026).counts).toEqual({ all: 5, valid: 2, check: 1, invalid: 2 });
});

test("the year defaults to today in India", () => {
  const year = Number(new Intl.DateTimeFormat("en", { timeZone: "Asia/Kolkata", year: "numeric" }).format());
  expect(checkList(`U17110MH${year}PLC019786`).results[0]?.status).toBe("valid");
  expect(checkList(`U17110MH${year + 1}PLC019786`).results[0]?.status).toBe("invalid");
});

describe("repeats", () => {
  test("point to the first line and keep their status", () => {
    const results = check(`${A}\nAAA-1234\nl17110 mh1973 plc019786\naaa1234\n${A}`);
    expect(results.map((r) => r.repeatOf)).toEqual([null, null, 1, 2, 1]);
    expect(results[2]?.status).toBe("valid");
  });

  test("work on one line and for broken numbers", () => {
    expect(check(`${A} ${A}`)[1]?.repeatOf).toBe(1);
    expect(check("AAA-123\nAAA-123")[1]?.repeatOf).toBe(1);
  });

  test("lines without a number are not repeats", () => {
    expect(check("hello\nhello").map((r) => r.repeatOf)).toEqual([null, null]);
  });
});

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
