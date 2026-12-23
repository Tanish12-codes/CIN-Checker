// Suggests a fix for look-alike characters. The position decides whether a letter or a digit
// belongs there. A suggestion is given only if the fixed number passes every check.
import { checkCin, type Checked } from "./cin";
import { checkLlpin } from "./llpin";

const TO_DIGIT: Record<string, string> = { O: "0", I: "1", S: "5", B: "8" };
const TO_LETTER: Record<string, string> = { "0": "O", "1": "I", "5": "S", "8": "B" };

// A = a letter belongs here, 0 = a digit belongs here.
const CIN_PATTERN = "A00000AA0000AAA000000";

export function suggestCin(cin: string, currentYear: number): string | null {
  if (cin.length !== CIN_PATTERN.length) return null; // never pad or shorten a number
  const fixed = swapLookAlikes(cin, CIN_PATTERN);
  return fixed !== cin && passes(checkCin(fixed, currentYear)) ? fixed : null;
}

export function suggestLlpin(letters: string, digits: string): string | null {
  if (letters.length !== 3 || digits.length !== 4) return null;
  const fixedLetters = swapLookAlikes(letters, "AAA");
  const fixedDigits = swapLookAlikes(digits, "0000");
  if (fixedLetters === letters && fixedDigits === digits) return null;
  return passes(checkLlpin(fixedLetters, fixedDigits)) ? `${fixedLetters}-${fixedDigits}` : null;
}

function swapLookAlikes(text: string, pattern: string): string {
  return [...text].map((char, i) => (pattern[i] === "0" ? TO_DIGIT : TO_LETTER)[char] ?? char).join("");
}

function passes(checked: Checked): boolean {
  return checked.errors.length === 0 && checked.warnings.length === 0;
}
