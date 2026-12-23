import { expect, test } from "vitest";
import { one } from "./helpers";

test.each([["AAA-1234", "AAA-1234"], ["aaa1234", "AAA-1234"], ["ACC-0186", "ACC-0186"], ["AAA 1234", "AAA-1234"], ["AAA—1234", "AAA-1234"]])(
  "%s is valid",
  (text, number) => expect(one(text)).toMatchObject({ number, status: "valid", errors: [] }),
);

test("facts never guess a state, year or listing", () => {
  expect(one("AAA-1234").facts).toEqual({
    kind: "LLP", listing: null, state: null, office: null, year: null, type: "Limited liability partnership",
  });
});

test("another first letter is check", () => {
  expect(one("BAA-1234").status).toBe("check");
  expect(one("BAA-1234").warnings).toHaveLength(1);
});

test.each([
  ["AA-1234", "An LLPIN starts with 3 letters, but “AA” has 2."],
  ["AAAA-1234", "An LLPIN starts with 3 letters, but “AAAA” has 4."],
  ["AAA-123", "An LLPIN ends with 4 digits, but “123” has 3."],
  ["AAA-12345", "An LLPIN ends with 4 digits, but “12345” has 5."],
  ["AAA-12", "An LLPIN ends with 4 digits, but “12” has 2."],
  ["A4A-1234", "The first 3 characters must be letters A–Z only, but “A4A” contains “4”."],
  ["AAA-12X4", "The last 4 characters must be digits 0–9 only, but “12X4” contains “X”."],
])("%s is invalid", (text, message) => {
  expect(one(text)).toMatchObject({ status: "invalid", errors: [message], facts: null, suggestion: null });
});

test("segments join back into the number", () => {
  const result = one("AAA123");
  expect(result.number).toBe("AAA-123");
  expect(result.segments).toEqual([
    { text: "AAA", bad: false }, { text: "-", bad: false }, { text: "123", bad: true },
  ]);
});

test("only the wrong half is marked", () => {
  const badHalf = (text: string) => one(text).segments.filter((s) => s.bad).map((s) => s.text);
  expect(badHalf("AAAA-1234")).toEqual(["AAAA"]);
  expect(badHalf("AAA-123")).toEqual(["123"]);
});

test("the warning names the first letter", () => {
  expect(one("BAA-1234").warnings).toEqual(["LLPINs so far start with A, but this starts with “B”."]);
  expect(one("AAA-1234").warnings).toEqual([]);
});

test("a look-alike in a number typed without a hyphen", () => {
  expect(one("A8C1234")).toMatchObject({ number: "A8C-1234", suggestion: "ABC-1234" });
});
