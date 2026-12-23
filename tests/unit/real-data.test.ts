// Real CINs from the Ministry of Corporate Affairs' 2016 company data.
import { expect, test } from "vitest";
import malformedFile from "../fixtures/real-cins-malformed.tsv?raw";
import validFile from "../fixtures/real-cins-valid.tsv?raw";
import { check, one } from "./helpers";

type Row = { cin: string; state: string };

function readRows(file: string): Row[] {
  const lines = file.split(/\r?\n/).slice(1).filter((line) => line !== "");
  return lines.map((line) => {
    const [cin = "", state = ""] = line.split("\t");
    return { cin, state };
  });
}

const valid = readRows(validFile);
const malformed = readRows(malformedFile);

test("the fixtures are complete", () => {
  expect(valid).toHaveLength(798);
  expect(malformed).toHaveLength(151);
});

// Company type is not compared with the official class: companies convert, and the register is inconsistent.
test("every real CIN is accepted with the official state", () => {
  const wrong = valid.filter(({ cin, state }) => {
    const result = one(cin);
    return result.status === "invalid" || result.number !== cin.toUpperCase() || result.facts?.state !== state;
  });
  expect(wrong).toEqual([]);
});

test("every malformed CIN is rejected with a specific reason", () => {
  const vague = /could not be told apart|No CIN or LLPIN/;
  const wrong = malformed.filter(({ cin }) => {
    const results = check(cin);
    const [result] = results;
    return results.length !== 1 || result?.status !== "invalid" || result.errors.length === 0 ||
      result.errors.length > 2 || result.errors.some((error) => vague.test(error));
  });
  expect(wrong).toEqual([]);
});

test.each([
  ["U.....TG1974PTC001818", ["The industry code is missing. It needs 5 digits."]],
  ["U\\5209TG1987PTC007859", ["The industry code must be digits 0–9 only, but “\\5209” contains “\\”."]],
  ["U00-00WB1947PTC015116", ["The industry code must be digits 0–9 only, but “00-00” contains “-”."]],
  ["U45201GJ1994NIL023650", ["“NIL” is not a known company type code."]],
  ["U01407LA1997PTC011730", ["“LA” is not a known state or RoC code."]],
])("%s blames the right part", (cin, errors) => {
  const result = one(cin);
  expect(result.errors).toEqual(errors);
  expect(result.raw).toBe(cin);
});
