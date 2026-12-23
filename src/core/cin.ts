// Checks one CIN. Input has capital letters and digits only.
import type { Facts, Segment } from "../contract";
import { STATES, STATE_HINTS, TYPES, TYPE_HINTS } from "./codes";

export type Checked = {
  errors: string[];
  warnings: string[];
  segments: Segment[];
  facts: Facts | null;
};

const OLDEST_YEAR = 1850; // India's first companies law

// The first four parts of a CIN, used to notice two CINs typed without a gap.
const CIN_START = /[LU]\d{5}[A-Z]{2}\d{4}/g;

const PARTS = [
  { name: "listing letter", length: 1, unit: "letter" },
  { name: "industry code", length: 5, unit: "digit" },
  { name: "state code", length: 2, unit: "letter" },
  { name: "year", length: 4, unit: "digit" },
  { name: "company type", length: 3, unit: "letter" },
  { name: "registration number", length: 6, unit: "digit" },
] as const;

/** Pass the parts if they are already known. Otherwise they are worked out from the number. */
export function checkCin(cin: string, currentYear: number, knownParts?: string[]): Checked {
  const starts = cin.match(CIN_START)?.length ?? 0;
  if (starts > 1) {
    const count = starts === 2 ? "two" : "several";
    const error = `This looks like ${count} CINs joined together. Put each one on its own line.`;
    return { errors: [error], warnings: [], segments: [{ text: cin, bad: true }], facts: null };
  }

  const parts = knownParts ?? splitCin(cin);
  if (!parts) {
    const error = `A CIN has 21 characters, but this has ${cin.length.toLocaleString("en-IN")}. Its parts could not be told apart.`;
    return { errors: [error], warnings: [], segments: [{ text: cin, bad: true }], facts: null };
  }

  const [listing = "", , state = "", year = "", type = "", registration = ""] = parts;
  const problems = parts.map((text, i) => shapeProblem(text, i));

  // Look at the meaning of a part only when its shape is right.
  problems[0] = listingProblem(listing);
  problems[2] ??= codeProblem(state, STATES[state]?.state, "state or RoC code", stateHint(state));
  problems[3] ??= yearProblem(Number(year), currentYear);
  problems[4] ??= codeProblem(type, TYPES[type]?.name, "company type code", typeHint(type));

  const errors = problems.filter((problem) => problem !== null);
  const segments = parts
    .map((text, i) => ({ text, bad: problems[i] !== null }))
    .filter((segment) => segment.text !== "");

  const stateInfo = STATES[state];
  const typeInfo = TYPES[type];
  if (errors.length > 0 || !stateInfo || !typeInfo) return { errors, warnings: [], segments, facts: null };

  const warnings: string[] = [];
  if (listing === "L" && !typeInfo.canList) {
    warnings.push(`This is marked listed (L), but “${type}” (${typeInfo.name}) cannot offer shares to the public.`);
  }
  if (registration === "000000") warnings.push("The registration number is 000000, which is unusual.");

  return {
    errors, warnings, segments,
    facts: {
      kind: "Company",
      listing: listing === "L" ? "Listed" : "Unlisted",
      state: stateInfo.state,
      office: stateInfo.office ?? null,
      year: Number(year),
      type: typeInfo.name,
    },
  };
}

/** Splits into the six parts, or returns null when the parts cannot be told apart. */
function splitCin(cin: string): string[] | null {
  const byPosition = splitByPosition(cin);
  if (cin.length === 21 && looksAligned(byPosition)) return byPosition;
  return splitBySoundEnding(cin) ?? splitByRuns(cin) ?? (cin.length === 21 ? byPosition : null);
}

function splitByPosition(cin: string): string[] {
  let start = 0;
  return PARTS.map((part) => cin.slice(start, (start += part.length)));
}

/** When the last four parts are sound, the industry code is whatever digits come before them, even none. */
function splitBySoundEnding(cin: string): string[] | null {
  const match = /^([LU]?)(\d{0,7})([A-Z]{2})(\d{4})([A-Z]{3})(\d{6})$/.exec(cin);
  return match ? match.slice(1) : null;
}

/** Splits where letters change to digits, which works even when a part has the wrong length. */
function splitByRuns(cin: string): string[] | null {
  const match = /^([A-Z]{0,3})(\d{1,7})([A-Z]{1,3})(\d{0,5})([A-Z]*)(\d*[A-Z]?)$/.exec(cin);
  return match ? match.slice(1) : null;
}

/**
 * 21 characters can still hide one part that is too long and another that is too short.
 * Trust the positions if at most one character is wrong, or if all the wrong ones are look-alikes.
 */
function looksAligned(parts: string[]): boolean {
  const wrong = parts.flatMap((text, i) => wrongKind(text, i));
  return wrong.length <= 1 || wrong.every((char) => "O0I1S5B8".includes(char));
}

function wrongKind(text: string, partIndex: number): string[] {
  const wrong = PARTS[partIndex]?.unit === "digit" ? /[^0-9]/g : /[^A-Z]/g;
  return text.match(wrong) ?? [];
}

function shapeProblem(text: string, partIndex: number): string | null {
  const part = PARTS[partIndex];
  if (!part) return null;
  if (text === "") return `The ${part.name} is missing. It needs ${part.length} ${part.unit}s.`;
  if (text.length !== part.length) {
    return `The ${part.name} needs ${part.length} ${part.unit}s, but “${text}” has ${text.length}.`;
  }
  const wrong = [...new Set(wrongKind(text, partIndex))];
  if (wrong.length === 0) return null;
  return `The ${part.name} must be ${part.unit === "digit" ? "digits 0–9" : "letters A–Z"} only, but “${text}” contains ${wrong.map((c) => `“${c}”`).join(" and ")}.`;
}

function listingProblem(text: string): string | null {
  if (text === "L" || text === "U") return null;
  if (text === "") return "The first letter is missing. It must be L (listed) or U (unlisted).";
  return `The first letter must be L (listed) or U (unlisted), but this has “${text}”.`;
}

function yearProblem(year: number, currentYear: number): string | null {
  if (year > currentYear) return `The year ${year} is in the future.`;
  if (year < OLDEST_YEAR) return `The year ${year} is too early. India's first companies law was passed in ${OLDEST_YEAR}.`;
  return null;
}

function codeProblem(code: string, meaning: string | undefined, what: string, hint: string | null): string | null {
  if (meaning) return null;
  return hint ?? `“${code}” is not a known ${what}.`;
}

function stateHint(code: string): string | null {
  const right = STATE_HINTS[code];
  return right ? `“${code}” is not a CIN state code. ${STATES[right]?.state} is “${right}”.` : null;
}

function typeHint(code: string): string | null {
  const right = TYPE_HINTS[code];
  return right ? `“${code}” is not a CIN company type. ${TYPES[right]?.name} is “${right}”.` : null;
}
