// The entry point: text in, report out.
import type { Report, Result } from "../contract";
import { checkCin, type Checked } from "./cin";
import { OTHER_IDS } from "./codes";
import { checkLlpin, splitLlpin } from "./llpin";
import { cleanLine, compact, originalText } from "./normalise";
import { findNumbers, type Found } from "./parse";
import { suggestCin, suggestLlpin } from "./suggest";

export { toCsv, toTsv } from "./export";

const NOT_FOUND = "No CIN or LLPIN was found here. A CIN has 21 characters. An LLPIN has 3 letters and 4 digits.";

export function checkList(text: string, currentYear: number = yearInIndia()): Report {
  const results: Result[] = [];
  const firstLines = new Map<string, number>(); // number -> line where it first appeared
  let firstTyped: { line: number; raw: string } | null = null; // the first line with anything on it

  text.split(/\r\n|[\n\r\u2028\u2029]/).forEach((original, index) => {
    const line = index + 1;
    const clean = cleanLine(original);
    if (firstTyped === null && clean.text.trim() !== "") firstTyped = { line, raw: original.trim() };

    findNumbers(clean.text).forEach((found, position) => {
      const raw = originalText(clean, found.start, found.end);
      const checked = checkFound(found, raw, currentYear);
      const { number } = checked;
      results.push({
        id: `${line}-${position + 1}`,
        line,
        raw,
        number,
        status: checked.errors.length > 0 ? "invalid" : checked.warnings.length > 0 ? "check" : "valid",
        errors: checked.errors,
        warnings: checked.warnings,
        segments: checked.segments,
        facts: checked.facts,
        suggestion: checked.suggestion,
        repeatOf: firstLines.get(number) ?? null,
      });
      if (number !== "" && !firstLines.has(number)) firstLines.set(number, line);
    });
  });

  // Headings and separators are skipped, but if there was nothing else, say so instead of staying silent.
  if (results.length === 0 && firstTyped !== null) results.push(nothingFound(firstTyped));

  const count = (status: Result["status"]) => results.filter((r) => r.status === status).length;
  return {
    results,
    counts: { all: results.length, valid: count("valid"), check: count("check"), invalid: count("invalid") },
  };
}

function nothingFound(typed: { line: number; raw: string }): Result {
  return { id: `${typed.line}-1`, ...typed, status: "invalid", repeatOf: null, ...notANumber("", NOT_FOUND) };
}

type CheckedNumber = Checked & { number: string; suggestion: string | null };

function checkFound(found: Found, raw: string, currentYear: number): CheckedNumber {
  const number = found.parts?.join("") ?? compact(found.text);

  switch (found.kind) {
    case "cin": {
      const checked = checkCin(number, currentYear, found.parts);
      const suggestion = checked.errors.length > 0 ? suggestCin(number, currentYear) : null;
      return { ...checked, number, suggestion };
    }
    case "llpin": {
      const [letters = "", digits = ""] = found.parts ?? splitLlpin(found.text);
      const checked = checkLlpin(letters, digits);
      const suggestion = checked.errors.length > 0 ? suggestLlpin(letters, digits) : null;
      return { ...checked, number: `${letters}-${digits}`, suggestion };
    }
    case "joined":
      return notANumber(raw, "This looks like a CIN and an LLPIN joined together. Put each one on its own line.");
    case "ending":
      return notANumber(raw, "This looks like part of a CIN. A CIN has 21 characters and must be on one line.");
    case "other": {
      const name = OTHER_IDS.find((id) => id.shape.test(number))?.name;
      return notANumber(number, `This looks like ${name}, not a CIN or LLPIN.`);
    }
    case "text":
      return notANumber("", NOT_FOUND);
  }
}

function notANumber(number: string, error: string): CheckedNumber {
  const segments = number === "" ? [] : [{ text: number, bad: true }];
  return { number, errors: [error], warnings: [], segments, facts: null, suggestion: null };
}

function yearInIndia(): number {
  return Number(new Intl.DateTimeFormat("en", { timeZone: "Asia/Kolkata", year: "numeric" }).format());
}
