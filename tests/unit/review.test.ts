// Findings from an independent review of the live page. Each block carries the ID of its finding.
import { describe, expect, test } from "vitest";
import { check, numbers, one, statuses } from "./helpers";

const GOOD = "L17110MH1973PLC019786";

describe("F1: a stray symbol or space inside a CIN", () => {
  test.each([
    ["L17110MH1973P#C019786", "P#C", "The company type must be letters A–Z only, but “P#C” contains “#”."],
    ["L17110M#1973PLC019786", "M#", "The state code must be letters A–Z only, but “M#” contains “#”."],
    ["L17110#H1973PLC019786", "#H", "The state code must be letters A–Z only, but “#H” contains “#”."],
    ["L17110MH#973PLC019786", "#973", "The year must be digits 0–9 only, but “#973” contains “#”."],
    ["L17110MH1973PLC01#786", "01#786", "The registration number must be digits 0–9 only, but “01#786” contains “#”."],
    ["L17110MH1973PLC01 786", "01786", "The registration number needs 6 digits, but “01786” has 5."],
    ["L17110MH1973P C019786", "PC", "The company type needs 3 letters, but “PC” has 2."],
    ["L17 10MH1973PLC019786", "1710", "The industry code needs 5 digits, but “1710” has 4."],
    ["L17110__proto__1973PLC019786", "__PROTO__", "The state code needs 2 letters, but “__PROTO__” has 9."],
    ["L17110MH1973__proto__019786", "__PROTO__", "The company type needs 3 letters, but “__PROTO__” has 9."],
    ["L17110<img src=x onerror=alert(1)>1973PLC019786", "<IMG SRC=X ONERROR=ALERT(1)>",
      "The state code needs 2 letters, but “<IMG SRC=X ONERROR=ALERT(1)>” has 28."],
  ])("%s", (text, badPart, message) => {
    const result = one(text);
    expect(result).toMatchObject({ status: "invalid", raw: text, errors: [message], facts: null });
    expect(result.segments.filter((s) => s.bad)).toEqual([{ text: badPart, bad: true }]);
    expect(result.segments.map((s) => s.text).join("")).toBe(result.number);
  });

  test.each([
    "L 17110 MH 1973 PLC 019786", "L-17110-MH-1973-PLC-019786", "L17110/MH/1973/PLC/019786", `CIN: ${GOOD}`,
    `1. ${GOOD}`, `Reliance Industries Ltd,${GOOD},Active`,
  ])("%s is still one valid result", (text) => {
    expect(one(text)).toMatchObject({ number: GOOD, status: "valid" });
  });

  test("lines with two numbers still give two results", () => {
    expect(statuses(`${GOOD}/AAA-0001`)).toEqual(["valid", "valid"]);
    expect(statuses("L17110 MH1973 PLC019786 L85110KA1981PLC013115")).toEqual(["valid", "valid"]);
    expect(statuses(`${GOOD}, L17110XX1973PLC019786`)).toEqual(["valid", "invalid"]);
    expect(statuses(`${GOOD} L17110MH1973PL`)).toEqual(["valid", "invalid"]);
  });

  test("two broken numbers beside each other are not merged", () => {
    expect(numbers("L17110MH1973P & L1711KA1981PLC013115")).toEqual(["L17110MH1973P", "L1711KA1981PLC013115"]);
    expect(numbers("L17110MH1973P L1711KA1981PLC013115")).toEqual(["L17110MH1973P", "L1711KA1981PLC013115"]);
  });

  test.each(["#", " "])("any character replaced by %j never makes a typed part “missing”", (stray) => {
    for (let i = 0; i < GOOD.length; i++) {
      const text = GOOD.slice(0, i) + stray + GOOD.slice(i + 1);
      const result = one(text);
      expect(result.status, text).toBe("invalid");
      expect(result.errors, text).toHaveLength(1);
      // With a space in place of the L, the first letter really is missing.
      if (i > 0 || stray === "#") expect(result.errors[0], text).not.toContain("missing");
    }
  });
});

describe("F2: a CIN split over two lines", () => {
  test.each([
    ["L17110MH197", "3PLC019786"], ["L17110MH1973", "PLC019786"], ["l17110mh1973pl", "c019786"],
    ["L17110MH1973", "PLC 019786"], ["L17110MH", "1973PLC019786"],
  ])("%s then %s", (first, second) => {
    const [one, two, ...rest] = check(`${first}\n${second}`);
    expect(rest).toEqual([]);
    expect(one?.status).toBe("invalid");
    expect(two).toMatchObject({
      status: "invalid", number: second, raw: second, segments: [{ text: second, bad: true }], suggestion: null,
      errors: ["This looks like part of a CIN. A CIN has 21 characters and must be on one line."],
    });
  });

  test("an LLPIN without a hyphen is still an LLPIN", () => {
    expect(one("AAB1234")).toMatchObject({ number: "AAB-1234", status: "valid" });
    expect(one("AAB123456").errors).toEqual(["An LLPIN ends with 4 digits, but “123456” has 6."]);
  });

  test("no message contains empty quotation marks, wherever a CIN is cut", () => {
    for (let i = 1; i < GOOD.length; i++) {
      for (const result of check(`${GOOD.slice(0, i)}\n${GOOD.slice(i)}`)) {
        expect(result.errors.join(" ")).not.toContain("“”");
        expect(result.status).toBe("invalid");
      }
    }
    for (const text of ["7AAA1234", "3AB12345", "12AB3456", "1ABC123"]) expect(one(text).errors.join(" ")).not.toContain("“”");
  });
});

describe("F3: CINs joined together", () => {
  const SECOND = "L85110KA1981PLC013115";
  const TWO = "This looks like two CINs joined together. Put each one on its own line.";

  test("two CINs", () => {
    expect(one(GOOD + SECOND)).toMatchObject({ status: "invalid", number: GOOD + SECOND, errors: [TWO] });
    expect(one("L17110MH1973PLC01978" + SECOND).errors).toEqual([TWO]);
  });

  test("three CINs", () => {
    expect(one(GOOD + SECOND + GOOD).errors).toEqual([
      "This looks like several CINs joined together. Put each one on its own line.",
    ]);
  });

  test("one digit too many is still a registration number problem", () => {
    expect(one("L17110MH1973PLC0197866").errors).toEqual(["The registration number needs 6 digits, but “0197866” has 7."]);
  });
});
