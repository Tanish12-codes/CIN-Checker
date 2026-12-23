import { expect, test } from "vitest";
import { toCsv, toTsv } from "../../src/core";
import { check } from "./helpers";

test("CSV has a heading and one row per result", () => {
  const rows = toCsv(check("L17110MH1973PLC019786\nAAA-1234")).trimEnd().split("\r\n");
  expect(rows).toHaveLength(3);
  expect(rows[0]).toBe(
    "\uFEFFLine,Number,Format,Kind,Listing,State,RoC office,Year,Type,Errors,Warnings,Suggestion,Repeat of line,Original text",
  );
  expect(rows[1]).toBe(
    "1,L17110MH1973PLC019786,valid,Company,Listed,Maharashtra,,1973,Public limited company,,,,,L17110MH1973PLC019786",
  );
});

test("CSV quotes commas and doubles quotes", () => {
  expect(toCsv(check('say "hi", there'))).toContain('"say ""hi"", there"');
});

test.each(["=1+1", "+1+1", "-1+1", "@SUM(A1)", "  =1+1", "＝1+1"])("%j cannot run as a formula", (text) => {
  const results = check("AAA-1234").map((r) => ({ ...r, raw: text }));
  expect(toCsv(results).trimEnd().endsWith(`,'${text}`)).toBe(true);
  expect(toTsv(results).trimEnd().endsWith(`\t'${text}`)).toBe(true);
});

test("TSV keeps tabs and line breaks out of cells", () => {
  const results = check("AAA-1234").map((r) => ({ ...r, raw: "a\tb\r\nc" }));
  const rows = toTsv(results).trimEnd().split("\r\n");
  expect(rows).toHaveLength(2);
  expect(rows[1]?.split("\t")).toHaveLength(14);
});

test("several errors are separated by a space", () => {
  expect(toCsv(check("X17110XX1973PLC019786"))).toContain("but this has “X”. “XX” is not");
});

test("line breaks inside a cell become one space, and an ordinary = or - is left alone", () => {
  const results = check("AAA-1234").map((r) => ({ ...r, raw: "a\r\n\tb = c-d" }));
  expect(toTsv(results).trimEnd().endsWith("\ta b = c-d")).toBe(true);
});
