import { checkList } from "../../src/core";
import type { Result } from "../../src/contract";

export const YEAR = 2026;

export const check = (text: string): Result[] => checkList(text, YEAR).results;

/** Checks text that should give exactly one result. */
export function one(text: string): Result {
  const results = check(text);
  if (results.length !== 1) {
    throw new Error(`Expected 1 result for "${text}", got ${JSON.stringify(results.map((r) => r.raw))}`);
  }
  return results[0]!;
}

export const numbers = (text: string): string[] => check(text).map((r) => r.number);
export const statuses = (text: string): string[] => check(text).map((r) => r.status);
