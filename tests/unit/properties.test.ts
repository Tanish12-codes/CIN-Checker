// Rules that must hold for any input, tried on 200 generated examples each.
// The seed is fixed, so every run tries the same examples.
// fc.assert is asynchronous: without "await" a failing rule would not fail its test.
import * as fc from "fast-check";
import { expect, test } from "vitest";
import { toCsv, toTsv } from "../../src/core";
import { STATES, TYPES } from "../../src/core/codes";
import { check, one, YEAR } from "./helpers";

fc.configureGlobal({ seed: 20161, numRuns: 200 });

const LETTERS = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"];
const DIGITS = [..."0123456789"];
const digits = (length: number) => fc.string({ unit: fc.constantFrom(...DIGITS), minLength: length, maxLength: length });
const letters = (length: number) => fc.string({ unit: fc.constantFrom(...LETTERS), minLength: length, maxLength: length });

const cinParts = fc.tuple(
  fc.constantFrom("L", "U"),
  digits(5),
  fc.constantFrom(...Object.keys(STATES)),
  fc.integer({ min: 1850, max: YEAR }).map(String),
  fc.constantFrom(...Object.keys(TYPES)),
  digits(6),
);
// APR and AUG are left out: beside another number, "APR-2000" is read as a date.
const llpinLetters = letters(2).map((rest) => "A" + rest).filter((text) => text !== "APR" && text !== "AUG");
const llpinParts = fc.tuple(llpinLetters, digits(4));

// One part made too long, too short, the wrong kind of character, or an unknown value.
const PART_NAMES = ["first letter", "industry code", "state", "year", "company type", "registration number"];
const brokenCin = fc
  .tuple(cinParts, fc.nat(5), fc.constantFrom("longer", "shorter", "wrong kind", "unknown"), fc.nat(5))
  .map(([parts, index, how, at]) => {
    const part = parts[index] ?? "";
    const isLetters = index === 0 || index === 2 || index === 4;
    const place = at % part.length;
    const unknown = ["X", part + "0", "ZZ", "1849", "ZZZ", part + "0"][index] ?? "";
    const bad = {
      longer: part + (isLetters ? "X" : "7"),
      shorter: part.slice(0, place) + part.slice(place + 1),
      "wrong kind": part.slice(0, place) + (isLetters ? "7" : "X") + part.slice(place + 1),
      unknown,
    }[how];
    return { index, bad, parts: parts.map((text, i) => (i === index ? bad : text)) };
  });

/** The parts of a result that describe the number, leaving out where and how it was typed. */
function answer(text: string) {
  const { number, status, errors, warnings, segments, facts, suggestion } = one(text);
  return { number, status, errors, warnings, segments, facts, suggestion };
}

test("1. a CIN built from valid parts decodes back to those parts", async () => {
  await fc.assert(fc.property(cinParts, (parts) => {
    const [listing, , state, year, type] = parts;
    const result = one(parts.join(""));
    expect(result.status).not.toBe("invalid");
    expect(result.segments).toEqual(parts.map((text) => ({ text, bad: false })));
    expect(result.facts).toEqual({
      kind: "Company",
      listing: listing === "L" ? "Listed" : "Unlisted",
      state: STATES[state]?.state,
      office: STATES[state]?.office ?? null,
      year: Number(year),
      type: TYPES[type]?.name,
    });
  }));
});

test("2. case, spaces, separators and labels never change the answer", async () => {
  // "7 17110 MH ..." is left out: a digit on its own at the start is read as list numbering.
  const spacedOut = brokenCin.map((broken) => broken.parts).filter(([first = ""]) => !/\d/.test(first));
  // "AND 1234" is left out: with only a space, AND is read as the word joining two numbers.
  const anyParts = fc.oneof(cinParts, spacedOut, llpinParts.filter(([first]) => first !== "AND"));
  const label = fc.constantFrom("", "CIN: ", "CIN No. ", "LLPIN - ", "1. ", "12) ", "• ", '"');
  const separator = fc.constantFrom("", " ", "  ", "-", " - ", "–", ".", "/", "_", "\u00A0", "\u200B");
  await fc.assert(fc.property(anyParts, label, separator, fc.boolean(), (parts, before, between, lower) => {
    const typed = before + parts.join(between);
    expect(answer(lower ? typed.toLowerCase() : typed)).toEqual(answer(parts.join("")));
  }));
});

test("3. breaking one part blames only that part", async () => {
  await fc.assert(fc.property(brokenCin, ({ index, bad, parts }) => {
    const result = one(parts.join(""));
    expect(result.status).toBe("invalid");
    expect(result.errors).toHaveLength(1);
    const unknownCode = index === 2 ? "state or RoC code" : "company type code";
    expect(result.errors[0]).toMatch(new RegExp(`${PART_NAMES[index]}|${unknownCode}`));
    expect(result.segments.filter((s) => s.bad)).toEqual(bad === "" ? [] : [{ text: bad, bad: true }]);
  }));
});

test("4. any suggestion offered is itself valid", async () => {
  const LOOK_ALIKE: Record<string, string> = { "0": "O", "1": "I", "5": "S", "8": "B", O: "0", I: "1", S: "5", B: "8" };
  const number = fc.oneof(cinParts.map((p) => p.join("")), brokenCin.map((b) => b.parts.join("")), llpinParts.map((p) => p.join("-")));
  let offered = 0;
  await fc.assert(fc.property(number, fc.array(fc.boolean(), { minLength: 24, maxLength: 24 }), (text, swap) => {
    const typed = [...text].map((char, i) => (swap[i] ? LOOK_ALIKE[char] ?? char : char)).join("");
    for (const { suggestion } of check(typed)) {
      if (suggestion === null) continue;
      offered++;
      expect(one(suggestion)).toMatchObject({ status: "valid", number: suggestion });
      expect(suggestion).toHaveLength(typed.length);
    }
  }));
  expect(offered).toBeGreaterThan(20); // otherwise this test would prove nothing
});

test("5. a list never loses a number, whatever the separator", async () => {
  const number = fc.oneof(cinParts.map((p) => p.join("")), brokenCin.map((b) => b.parts.join("")), llpinParts.map((p) => p.join("-")));
  const separator = fc.constantFrom(" ", "   ", ",", ", ", ";", "\t", "|", " / ", " - ", " and ", " & ", "\n", "\r\n", "\n\n", "\n• ");
  await fc.assert(fc.property(fc.array(number, { minLength: 1, maxLength: 6 }), separator, (list, between) => {
    expect(check(list.join(between)).map((r) => r.number)).toEqual(list);
  }));
});

test("6. arbitrary text never crashes the checker or puts a formula in an export", async () => {
  const piece = fc.oneof(
    fc.string({ unit: "binary" }),
    fc.constantFrom("=1+1", "+", "-", "@SUM(A1)", "＝1", "\t", "\n", "\r", '"', ",", "\u200B", "\0", "AAA-1234", "L17110MH1973PLC01978"),
  );
  const text = fc.array(piece, { maxLength: 8 }).map((pieces) => pieces.join(""));
  await fc.assert(fc.property(text, (typed) => {
    const results = check(typed);
    for (const [file, separator] of [[toCsv(results).slice(1), ","], [toTsv(results), "\t"]] as const) {
      const rows = readTable(file, separator);
      expect(rows).toHaveLength(results.length + 1);
      for (const row of rows) {
        expect(row).toHaveLength(14);
        for (const cell of row) expect(cell).not.toMatch(/^[\s\p{C}]*[=+\-@＝＋－＠]/u);
      }
    }
  }));
});

/** Reads a table back the way a spreadsheet does. */
function readTable(file: string, separator: string): string[][] {
  const rows: string[][] = [[]];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < file.length; i++) {
    const char = file[i] ?? "";
    if (quoted && char === '"' && file[i + 1] === '"') { cell += '"'; i++; }
    else if (char === '"' && (quoted || cell === "")) quoted = !quoted;
    else if (!quoted && (char === separator || char === "\n")) {
      rows.at(-1)?.push(cell.replace(/\r$/, ""));
      cell = "";
      if (char === "\n") rows.push([]);
    } else cell += char;
  }
  return rows.slice(0, -1);
}
