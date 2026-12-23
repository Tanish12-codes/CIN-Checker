import type { Report, Result } from "../contract";

// Typed stubs, so the page can be built before the logic is ready.

export function checkList(_text: string, _currentYear?: number): Report {
  return { results: [], counts: { all: 0, valid: 0, check: 0, invalid: 0 } };
}

export function toCsv(_results: Result[]): string {
  return "";
}

export function toTsv(_results: Result[]): string {
  return "";
}
