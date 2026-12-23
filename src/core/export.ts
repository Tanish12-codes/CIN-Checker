// Turns results into CSV (for a file) and TSV (for pasting into a spreadsheet).
import type { Result, Status } from "../contract";

const HEADINGS = [
  "Line", "Number", "Status", "Kind", "Listing", "State", "RoC office", "Year", "Type",
  "Errors", "Warnings", "Suggestion", "Repeat of line", "Original text",
];

// The same words as on the page.
const STATUS_WORDS: Record<Status, string> = { valid: "Valid", check: "Check", invalid: "Not valid" };

function toRow(r: Result): string[] {
  return [
    r.line, r.number, STATUS_WORDS[r.status], r.facts?.kind, r.facts?.listing, r.facts?.state, r.facts?.office, r.facts?.year,
    r.facts?.type, r.errors.join(" "), r.warnings.join(" "), r.suggestion, r.repeatOf, r.raw,
  ].map((value) => String(value ?? ""));
}

export function toCsv(results: Result[]): string {
  // The invisible first character tells Excel the file is UTF-8, so “ ” display correctly.
  return "\uFEFF" + toTable(results, ",");
}

export function toTsv(results: Result[]): string {
  return toTable(results, "\t");
}

function toTable(results: Result[], separator: string): string {
  const rows = [HEADINGS, ...results.map(toRow)];
  return rows.map((row) => row.map((cell) => toCell(cell, separator)).join(separator) + "\r\n").join("");
}

function toCell(value: string, separator: string): string {
  let cell = value.replace(/[\t\r\n]+/g, " ");
  // A leading apostrophe makes a spreadsheet show the cell as text instead of running it.
  if (/^[\s\p{C}]*[=+\-@＝＋－＠]/u.test(cell)) cell = "'" + cell;
  return cell.includes('"') || cell.includes(separator) ? `"${cell.replaceAll('"', '""')}"` : cell;
}
