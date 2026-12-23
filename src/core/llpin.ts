// Checks one LLPIN. It is a running number, so it says nothing about state, year or listing.
import type { Checked } from "./cin";
import { compact } from "./normalise";

/** Splits into letters and digits: at the typed separator, or else where the letters end. */
export function splitLlpin(text: string): [string, string] {
  const typed = /^([\p{L}\p{N}]+)[^\p{L}\p{N}]+([\p{L}\p{N}]+)$/u.exec(text);
  if (typed) return [typed[1] ?? "", typed[2] ?? ""];

  const joined = compact(text);
  if (joined.length === 7) return [joined.slice(0, 3), joined.slice(3)];
  const lettersEnd = joined.search(/(?<=\p{L})\d/u);
  return [joined.slice(0, lettersEnd), joined.slice(lettersEnd)];
}

export function checkLlpin(letters: string, digits: string): Checked {
  const lettersError = lettersProblem(letters);
  const digitsError = digitsProblem(digits);
  const errors = [lettersError, digitsError].filter((error) => error !== null);
  const segments = [
    { text: letters, bad: lettersError !== null },
    { text: "-", bad: false },
    { text: digits, bad: digitsError !== null },
  ];
  if (errors.length > 0) return { errors, warnings: [], segments, facts: null };

  const warnings = letters.startsWith("A")
    ? []
    : [`LLPINs so far start with A, but this starts with “${letters[0]}”.`];
  return {
    errors, warnings, segments,
    facts: { kind: "LLP", listing: null, state: null, office: null, year: null, type: "Limited liability partnership" },
  };
}

function lettersProblem(letters: string): string | null {
  if (letters.length !== 3) return `An LLPIN starts with 3 letters, but “${letters}” has ${letters.length}.`;
  const wrong = letters.match(/[^A-Z]/);
  return wrong ? `The first 3 characters must be letters A–Z, but “${letters}” contains “${wrong[0]}”.` : null;
}

function digitsProblem(digits: string): string | null {
  if (digits.length !== 4) return `An LLPIN ends with 4 digits, but “${digits}” has ${digits.length}.`;
  const wrong = digits.match(/[^0-9]/);
  return wrong ? `The last 4 characters must be digits 0–9, but “${digits}” contains “${wrong[0]}”.` : null;
}
