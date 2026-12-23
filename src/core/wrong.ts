// Explains the wrong characters in one part of a number. Used by both cin.ts and llpin.ts.
import { ALPHABET_LOOK_ALIKES } from "./codes";
import { compact } from "./normalise";

export type Unit = "digit" | "letter";

/**
 * How many digits and letters text has, if that is the wrong number. Otherwise null.
 * Symbols are not counted. When they explain why the part is short, as in "P#", they are the problem, not the length.
 */
export function wrongLength(text: string, needed: number): number | null {
  const count = compact(text).length;
  const hasSymbol = count < text.length;
  if (count === needed || (count < needed && hasSymbol)) return null;
  return count;
}

/** The characters in text that are not an ordinary digit or letter, each listed once. */
export function wrongCharacters(text: string, unit: Unit): string[] {
  return [...new Set(text.match(unit === "digit" ? /[^0-9]/gu : /[^A-Z]/gu) ?? [])];
}

/** One sentence naming the wrong characters, or null when there are none. */
export function wrongCharacterProblem(what: string, text: string, unit: Unit): string | null {
  const wrong = wrongCharacters(text, unit);
  if (wrong.length === 0) return null;

  if (unit === "digit" && wrong.every((char) => /\p{Nd}/u.test(char))) {
    return `${what} must be typed with the digits 0–9. “${text}” uses digits from another script.`;
  }

  const rule = `${what} must be ${unit === "digit" ? "digits 0–9" : "letters A–Z"} only`;
  if (wrong.every((char) => ALPHABET_LOOK_ALIKES[char])) {
    const list = wrong.map((char) => `the “${char}” looks like ${ALPHABET_LOOK_ALIKES[char]}`).join(" and ");
    return `${rule}. In “${text}”, ${list} but ${wrong.length === 1 ? "comes" : "they come"} from another alphabet.`;
  }
  return `${rule}, but “${text}” contains ${wrong.map((char) => `“${char}”`).join(" and ")}.`;
}
