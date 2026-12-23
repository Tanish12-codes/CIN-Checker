import { describe, expect, test } from "vitest";
import { checkList } from "../../src/core";
import { check } from "./helpers";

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
