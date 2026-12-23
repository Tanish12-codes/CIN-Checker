// Finds the numbers in one cleaned line. It only finds them; cin.ts and llpin.ts judge them.
import { HEADING_WORDS, OTHER_IDS, TYPES } from "./codes";
import { compact } from "./normalise";

export type Found = {
  kind: "cin" | "llpin" | "other" | "text";
  text: string;
  start: number;
  end: number;
  /** false for something that only matters if the line has nothing better, such as a PAN. */
  certain: boolean;
};

type Verdict = Pick<Found, "kind" | "certain">;

const GAP = "[ ._/-]{0,5}"; // what may sit between the parts of a number
const ANY = "[\\p{L}\\p{N}]"; // a letter or digit of any alphabet
const BEFORE = `(?<!${ANY})`;
const AFTER = `(?!${ANY}|-\\d)`;
const DIGIT = "[0-9OISB]"; // a digit, or a letter that looks like one

// A CIN with every part the right length. The last part may be spaced as "019 786", "01 97 86" or
// "0 1 9 7 8 6", but in "PLC01978 2" the 2 is not used to complete a short number.
const GOOD_CIN = new RegExp(
  BEFORE + "[LU]" + GAP + repeat("\\d", 5) + GAP + repeat("[A-Z]", 2) + GAP + repeat("\\d", 4) + GAP +
    repeat("[A-Z]", 3) + GAP + "(?:\\d{2} ?\\d{2} ?\\d{2}|\\d{3} \\d{3}|\\d(?: \\d){5})" + AFTER, "gu");

// Real records fill an incomplete industry code with other characters: U.....TG1974PTC001818.
// L or U and the last four parts are sound, so whatever is between them is the industry code.
const DAMAGED_INDUSTRY_CODE = new RegExp(
  BEFORE + "[LU][^\\s|,;]{0,8}?[A-Z]{2}\\d{4}[A-Z]{3}\\d{6}" + AFTER, "gu");

// The same six parts, but each may be too long, too short or contain look-alikes.
const ROUGH_CIN = new RegExp(
  BEFORE + "[A-Z]{0,2}" + GAP + DIGIT + "{3,7}" + GAP + "[A-Z0-9]{1,3}" + GAP + DIGIT + "{2,5}" + GAP +
    "[A-Z0-9]{1,4}(?:" + GAP + DIGIT + "{1,9}(?:-\\d{1,6})?)?" + AFTER, "gu");

// Six parts with a gap between each: "L 17110 MH X973 PLC 019786". The gaps show where each part ends,
// so any wrong character is allowed. The industry code must still look like digits.
const SPACED_CIN = new RegExp(
  BEFORE + "[LU]" + GAP + "(?=(?:[A-Z]?\\d){3})" +
    ["{3,7}", "{1,3}", "{2,5}", "{1,4}", "{1,9}"].map((length) => "[A-Z0-9]" + length).join("[ ._/-]{1,5}") + AFTER, "gu");

// "1234 AAB-1235 AAC-1236", from a list of LLPINs, also has the outline of a rough CIN.
const LLPIN_LIST = new RegExp("^[A-Z]{0,2}" + DIGIT + "{3,5}[A-Z]{3}" + DIGIT + "{3,5}[A-Z]{3}");

const WORD = new RegExp(ANY + "+", "gu");
const YEAR_AND_TYPE = new RegExp(`\\d{4}(${Object.keys(TYPES).join("|")})`);

// Two to four characters, then up to seven with a digit near the front.
const ROUGH_LLPIN = new RegExp(
  BEFORE + ANY + "{2,4}(?:" + GAP + "(?=[OISB]*\\d)|-(?=[A-Z]\\d))" + ANY + "{1,7}(?:-\\d{1,6})?" + AFTER, "gu");

// Three letters and four digits, allowing for look-alikes.
const NEAR_LLPIN = new RegExp("^[\\p{L}0158]{3}" + GAP + DIGIT + "{4}$", "u");
const HYPHEN_AND_DIGITS = new RegExp(`^${ANY}{3,4}-\\d{3,5}$`, "u");
const MONTH_AND_YEAR = /^(JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)[ -]?(19|20)\d\d$/;

export function findNumbers(line: string): Found[] {
  const found: Found[] = [];

  // Each step replaces what it finds with "|", so later steps cannot use it again.
  let rest = line
    .replace(/(?<![A-Z0-9])(LLPIN|CIN|NO|NUMBER|AND(?! ?[._/-] ?\d))(?![A-Z0-9])/g, blank)
    .replace(/(?<![A-Z0-9])(LLPIN|CIN)(?=[A-Z0-9]*\d)/g, blank);

  // Patterns used here must not contain capturing groups, or "start" would be a group instead.
  function take(pattern: RegExp, judge: (text: string) => Verdict | null) {
    rest = rest.replace(pattern, (text: string, start: number) => {
      const verdict = judge(text);
      if (!verdict) return text;
      found.push({ ...verdict, text, start, end: start + text.length });
      return blank(text);
    });
  }

  take(GOOD_CIN, () => ({ kind: "cin", certain: true }));
  take(DAMAGED_INDUSTRY_CODE, () => ({ kind: "cin", certain: true }));
  take(SPACED_CIN, (text) => (isRoughCin(compact(text)) ? { kind: "cin", certain: true } : null));
  take(ROUGH_CIN, (text) => (isRoughCin(compact(text)) ? { kind: "cin", certain: true } : null));
  take(WORD, judgeWord);
  take(ROUGH_LLPIN, (text) => (countLetters(text) >= 2 ? { kind: "llpin", certain: false } : null));

  // Now that the numbers are blanked out, see which LLPINs sit among ordinary words.
  for (const item of found) {
    if (item.kind === "llpin") item.certain = isCertainLlpin(item, rest);
  }

  const certain = found.filter((item) => item.certain);
  const best = certain.length > 0 ? certain : found;
  if (best.length > 0) return best.sort((a, b) => a.start - b.start);
  if (isBlankOrHeading(line)) return [];
  return [{ kind: "text", text: line, start: 0, end: line.length, certain: false }];
}

function isRoughCin(text: string): boolean {
  if (countDigits(text) < 5 || countLetters(text) < 2 || isOtherId(text)) return false;
  if (/^[LU]/.test(text)) return true;
  return text.length >= 15 && !LLPIN_LIST.test(text);
}

/** Judges one unbroken word: another identifier, or a CIN too damaged for ROUGH_CIN to find. */
function judgeWord(word: string): Verdict | null {
  if (isOtherId(word)) return { kind: "other", certain: false };
  if (/^[LU]\d{3}/.test(word)) return { kind: "cin", certain: true };
  if (countDigits(word) < 5 || countLetters(word) < 2) return null;
  return word.length >= 15 || YEAR_AND_TYPE.test(word) ? { kind: "cin", certain: true } : null;
}

/** Words like "ISO 9001" and "Ace 2000 Ltd" look like LLPINs, so be careful on a line with other numbers. */
function isCertainLlpin(item: Found, rest: string): boolean {
  if (MONTH_AND_YEAR.test(item.text)) return false;
  if (countDigits(item.text) < 3 && !/^A[A-Z]{2}(?![A-Z0-9])/.test(item.text)) return false;

  const wordBefore = /\p{L} {0,5}$/u.test(rest.slice(Math.max(0, item.start - 6), item.start));
  const wordAfter = /^ {0,5}\p{L}/u.test(rest.slice(item.end, item.end + 6));
  const amongWords = wordBefore || wordAfter;

  if (item.text.startsWith("A")) return !item.text.includes(" ") || !amongWords;
  return (NEAR_LLPIN.test(item.text) || HYPHEN_AND_DIGITS.test(item.text)) && !amongWords;
}

function isBlankOrHeading(line: string): boolean {
  if (/^\s*\d{1,5}[.)]\s*$/.test(line)) return true; // numbering with nothing after it
  const words = line.match(/[\p{L}\p{N}]+/gu) ?? [];
  return words.every((word) => HEADING_WORDS.has(word));
}

function isOtherId(text: string): boolean {
  return OTHER_IDS.some((id) => id.shape.test(text));
}

function countLetters(text: string): number {
  return text.replace(/\P{L}/gu, "").length;
}

function countDigits(text: string): number {
  return text.replace(/\D/g, "").length;
}

function blank(text: string): string {
  return "|".repeat(text.length);
}

/** repeat("x", 3) matches xxx, x x x and so on. */
function repeat(char: string, times: number): string {
  return `${char}(?: ?${char}){${times - 1}}`;
}
