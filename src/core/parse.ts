// Finds the numbers in one cleaned line. It only finds them; cin.ts and llpin.ts judge them.
import { HEADING_WORDS, OTHER_IDS, TYPES } from "./codes";
import { compact } from "./normalise";

export type Found = {
  /** "joined" is a CIN and an LLPIN with no gap. "ending" is the second half of a CIN cut in two. */
  kind: "cin" | "llpin" | "joined" | "ending" | "other" | "text";
  text: string;
  start: number;
  end: number;
  /** false for something that only matters if the line has nothing better, such as a PAN. */
  certain: boolean;
  /** The parts of the number, when the search already worked out where they start and end. */
  parts?: string[];
};

type Verdict = Pick<Found, "kind" | "certain" | "parts">;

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

// A CIN with one damaged part: the other five are sound, so whatever sits in between is that part.
// This keeps "L17110MH1973P#C019786" and "L17 10MH1973PLC019786" in one piece.
const SOUND = ["[LU]", "\\d{5}", "[A-Z]{2}", "\\d{4}", "[A-Z]{3}", "\\d{6}"];
const PART_LENGTHS = [1, 5, 2, 4, 3, 6];

// A CIN and an LLPIN with no gap between them, in either order.
const LLPIN = "[A-Z]{3}-?\\d{4}";
const JOINED = new RegExp(`${BEFORE}(?:${SOUND.join("")}${LLPIN}|${LLPIN}${SOUND.join("")})${AFTER}`, "gu");

const STRAY = "[#@$%&!?~^+=*<>\\\\]"; // symbols that are not list bullets, brackets or separators

// Up to 40 characters that do not run into another column or into the start of another CIN.
const ANYTHING = "(?:(?![LU]\\d{3})[^|,;\\t]){1,40}?";

// What the damaged part may be, by position. "not" lists how it may not start: as a sound part, or with the
// same kind of character as the part before it. In "19733PLC" the extra 3 belongs to the year, not to the type.
const not = (start: string) => `(?![ ._/-]*(?:${start}))`;
const DAMAGED = [
  STRAY + "(?! )", // in "AAA-0001 & 17110MH..." the "&" is not a first letter
  not("[A-Z][ ._/-]*\\d|\\d{5}(?!\\d)") + `(?:${ANYTHING})?`,
  not("\\d|[A-Z]{2}(?![A-Z])") + ANYTHING,
  not("[A-Z]|\\d{4}(?!\\d)") + ANYTHING,
  not("\\d|[A-Z]{3}(?![A-Z])") + ANYTHING,
  `(?:\\d{0,6}[^\\p{L}\\p{N}\\s|,;-]+\\d{1,6}(?!${STRAY})|\\d{0,5}${STRAY}(?!${STRAY})|\\d{1,4} \\d{1,4}(?![.)]))`,
];
const DAMAGED_CINS = DAMAGED.map((damaged, index) => {
  const before = SOUND.slice(0, index).join(GAP);
  const after = SOUND.slice(index + 1).join(GAP);
  return {
    find: new RegExp(BEFORE + before + damaged + after + AFTER, "gu"),
    split: new RegExp(`^(?<before>${before})(?<damaged>${damaged})(?<after>${after})$`, "u"),
  };
});

// A CIN with symbols in several parts, such as "L17110M#1973P#C019786". Each part may hold symbols and be
// one character short or two too long, but the exact length is tried first.
const WITH_SYMBOLS = [
  `(?:[LU]|${STRAY}(?! ))`,
  ...PART_LENGTHS.slice(1).map((length, index) => {
    const char = `(?:${index % 2 === 0 ? "\\d" : "[A-Z]"}|${STRAY})`; // digits and letters take turns
    return `(?:${char}{${length}}|${char}{${length - 1},${length + 2}})`;
  }),
];
const SYMBOLS_CIN = {
  find: new RegExp(BEFORE + WITH_SYMBOLS.join(GAP) + AFTER, "gu"),
  split: new RegExp(`^${WITH_SYMBOLS.map((part) => `(${part})`).join(GAP)}$`, "u"),
};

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

// The end of a CIN that was cut in two, such as "3PLC019786" or "C019786".
const TYPE_CODES = Object.keys(TYPES).join("|");
const TYPE_ENDINGS = Object.keys(TYPES).flatMap((type) => [type, type.slice(1), type.slice(2)]).join("|");
const CIN_ENDING = new RegExp(
  `${BEFORE}(?:(?:[A-Z]?\\d{4}|\\d{1,3})(?:${TYPE_CODES})|${TYPE_ENDINGS}) ?\\d{6}${AFTER}`, "gu");

const WORD = new RegExp(ANY + "+", "gu");
const YEAR_AND_TYPE = new RegExp(`\\d{4}(${TYPE_CODES})`);

// Two to four characters, then up to seven with a digit near the front.
const ROUGH_LLPIN = new RegExp(
  BEFORE + ANY + "{2,4}(?:" + GAP + "(?=[OISB]*\\p{Nd})|-(?=[A-Z]\\d))" + ANY + "{1,7}(?:-\\d{1,6})?" + AFTER, "gu");

// An LLPIN with a symbol among its digits, such as "AAA-00#1".
const SYMBOLS_LLPIN = new RegExp(
  `${BEFORE}[A-Z]{3}${GAP}(?=\\d*${STRAY})(?:(?:\\d|${STRAY}){4}|(?:\\d|${STRAY}){4}\\d)${AFTER}`, "gu");

// Three letters and four digits, allowing for look-alikes.
const NEAR_LLPIN = new RegExp("^[\\p{L}0158]{3}" + GAP + DIGIT + "{4}$", "u");
const HYPHEN_AND_DIGITS = new RegExp(`^${ANY}{3,4}-(?:\\d|${STRAY}){3,5}$`, "u");
const MONTH_AND_YEAR = /^(JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)[ -]?(19|20)\d\d$/;

// A blank line, a drawn line such as "---" or "|---|---|", an empty spreadsheet row, or a bullet on its own.
const SEPARATOR = /^[\s\-_=*.~#+|:;,'"/\\•·\u2500-\u257F]*$/;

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

  take(JOINED, () => ({ kind: "joined", certain: true }));
  take(GOOD_CIN, () => ({ kind: "cin", certain: true }));
  // The industry code (1) comes last: it may be empty, so "UTX 1850 PTC 000000" alone would match it.
  for (const index of [2, 3, 4, 5, 0, 1]) {
    const pattern = DAMAGED_CINS[index];
    if (pattern) take(pattern.find, (text) => judgeDamagedCin(text, pattern.split, index));
  }
  take(SYMBOLS_CIN.find, judgeCinWithSymbols);
  take(SPACED_CIN, (text) => (isRoughCin(compact(text)) ? { kind: "cin", certain: true } : null));
  take(ROUGH_CIN, (text) => (isRoughCin(compact(text)) ? { kind: "cin", certain: true } : null));
  // One or two letters and six digits may be something else, such as "T 400001", so those are less certain.
  take(CIN_ENDING, (text) => ({ kind: "ending", certain: countLetters(text) >= 3 }));
  take(SYMBOLS_LLPIN, judgeLlpinWithSymbols);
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

/** Splits a CIN around its damaged part, unless that part looks like words or a second number. */
function judgeDamagedCin(text: string, split: RegExp, index: number): Verdict | null {
  const groups = split.exec(text)?.groups;
  const length = PART_LENGTHS[index] ?? 0;
  const damaged = tidyDamagedPart(groups?.damaged ?? "");

  const hasSymbol = /[^\p{L}\p{N} ._/-]/u.test(damaged);
  if (damaged.includes(" ") && !hasSymbol && compact(damaged).length > length) return null;
  if (index === 5 && !hasSymbol && compact(damaged).length >= length) return null; // "01978 2" is not 019782
  if (countDigits(damaged) > (index === 1 || index === 5 ? 12 : 4)) return null;

  const typed = hasSymbol ? damaged : damaged.replaceAll(" ", "");
  return { kind: "cin", certain: true, parts: [...soundParts(groups?.before, 0), typed, ...soundParts(groups?.after, index + 1)] };
}

/** Leaves a CIN without symbols, or with too few digits and letters, to the later steps. */
function judgeCinWithSymbols(text: string): Verdict | null {
  if (!new RegExp(STRAY).test(text) || countDigits(text) < 5 || countLetters(text) < 2) return null;
  const parts = SYMBOLS_CIN.split.exec(text)?.slice(1);
  return parts ? { kind: "cin", certain: true, parts } : null;
}

/** In "AAA-0001!" the symbol comes after the number, so that is left to the later steps. */
function judgeLlpinWithSymbols(text: string): Verdict | null {
  if (!new RegExp(STRAY).test(text) || countDigits(text) < 2) return null;
  const digits = text.slice(3).replace(/^[ ._/-]+/, "");
  return { kind: "llpin", certain: false, parts: [text.slice(0, 3), digits] };
}

/** Removes one separator from each end, as in "-MH-". Doubled ones, as in "__proto__", were typed on purpose. */
function tidyDamagedPart(text: string): string {
  if (/^[ ._/-]*$/.test(text)) return ""; // only filler, as in "U.....TG1974PTC001818"
  return text.replace(/^ *[._/-]?(?![._/-]) */, "").replace(/ *(?<![._/-])[._/-]? *$/, "");
}

/** Cuts the sound parts on one side of the damage, starting with the part at firstIndex. */
function soundParts(text = "", firstIndex: number): string[] {
  const parts: string[] = [];
  let rest = compact(text);
  for (const length of PART_LENGTHS.slice(firstIndex)) {
    if (rest === "") break;
    parts.push(rest.slice(0, length));
    rest = rest.slice(length);
  }
  return parts;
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
  if (words.length === 0) return SEPARATOR.test(line);
  return words.every((word) => HEADING_WORDS.has(word));
}

function isOtherId(text: string): boolean {
  return OTHER_IDS.some((id) => id.shape.test(text));
}

function countLetters(text: string): number {
  return text.replace(/\P{L}/gu, "").length;
}

function countDigits(text: string): number {
  return text.replace(/\P{Nd}/gu, "").length; // digits of any script
}

function blank(text: string): string {
  return "|".repeat(text.length);
}

/** repeat("x", 3) matches xxx, x x x and so on. */
function repeat(char: string, times: number): string {
  return `${char}(?: ?${char}){${times - 1}}`;
}
