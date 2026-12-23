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
    ["L17110__proto__1973PLC019786", "__PROTO__", "The state code needs 2 letters, but “__PROTO__” has 5."],
    ["L17110MH1973__proto__019786", "__PROTO__", "The company type needs 3 letters, but “__PROTO__” has 5."],
    ["L17110<img src=x onerror=alert(1)>1973PLC019786", "<IMG SRC=X ONERROR=ALERT(1)>",
      "The state code needs 2 letters, but “<IMG SRC=X ONERROR=ALERT(1)>” has 20."],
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

describe("F4: characters from another alphabet or script", () => {
  // Built from code points, because these look the same as ordinary letters on screen.
  const cyrillic = { A: "\u0410", C: "\u0421", M: "\u041C" };
  const greekO = "\u039F";
  const devanagari = (text: string) => text.replace(/\d/g, (digit) => String.fromCodePoint(0x0966 + Number(digit)));
  const badParts = (text: string) => one(text).segments.filter((s) => s.bad).map((s) => s.text);

  test("a Cyrillic C in the company type", () => {
    const text = `L17110MH1973PL${cyrillic.C}019786`;
    expect(badParts(text)).toEqual([`PL${cyrillic.C}`]);
    expect(one(text)).toMatchObject({ status: "invalid", errors: [
      `The company type must be letters A–Z only. In “PL${cyrillic.C}”, the “${cyrillic.C}” looks like C but comes from another alphabet.`,
    ] });
  });

  test("a Cyrillic M in the state", () => {
    const text = `L17110${cyrillic.M}H1973PLC019786`;
    expect(badParts(text)).toEqual([`${cyrillic.M}H`]);
    expect(one(text).errors).toEqual([
      `The state code must be letters A–Z only. In “${cyrillic.M}H”, the “${cyrillic.M}” looks like M but comes from another alphabet.`,
    ]);
  });

  test("Cyrillic letters in an LLPIN", () => {
    const letters = cyrillic.A.repeat(3);
    expect(badParts(`${letters}-0001`)).toEqual([letters]);
    expect(one(`${letters}-0001`)).toMatchObject({ status: "invalid", errors: [
      `The first 3 characters must be letters A–Z only. In “${letters}”, the “${cyrillic.A}” looks like A but comes from another alphabet.`,
    ] });
  });

  test("a Greek O at the start of the registration number", () => {
    const text = `L17110MH1973PLC${greekO}19786`;
    expect(badParts(text)).toEqual([`${greekO}19786`]);
    expect(one(text)).toMatchObject({ status: "invalid", suggestion: null, errors: [
      `The registration number must be digits 0–9 only. In “${greekO}19786”, the “${greekO}” looks like O but comes from another alphabet.`,
    ] });
  });

  test("digits of another script", () => {
    const result = one(devanagari(GOOD));
    expect(result.status).toBe("invalid");
    expect(result.errors).toEqual([
      `The industry code must be typed with the digits 0–9. “${devanagari("17110")}” uses digits from another script.`,
      `The year must be typed with the digits 0–9. “${devanagari("1973")}” uses digits from another script.`,
      `The registration number must be typed with the digits 0–9. “${devanagari("019786")}” uses digits from another script.`,
    ]);
    expect(one(`AAA-${devanagari("1234")}`).errors[0]).toContain("must be typed with the digits 0–9");
  });

  test("several look-alikes in one part are all named", () => {
    expect(one(`L17110${cyrillic.M}\u041D1973PLC019786`).errors[0]).toContain(
      `the “${cyrillic.M}” looks like M and the “\u041D” looks like H but they come from another alphabet.`,
    );
  });
});

describe("F5: input without any number", () => {
  const NOT_FOUND = "No CIN or LLPIN was found here. A CIN has 21 characters. An LLPIN has 3 letters and 4 digits.";

  test.each(["😀", "---", "...", "?", "CIN:", "A", "A ".repeat(50_000), "S.No,Company,CIN", "1.\n2.", "\n---\n"])(
    "%j gets one answer", (text) => {
      expect(one(text)).toMatchObject({ status: "invalid", number: "", errors: [NOT_FOUND], repeatOf: null });
    },
  );

  test("the answer points to the first line with something on it", () => {
    expect(one("\n  \nCIN:\n---")).toMatchObject({ line: 3, raw: "CIN:" });
  });

  test.each(["", "   ", "\n\n", " \t\r\n\u00A0 ", "\u200B\uFEFF"])("an empty box (%j) gets no answer", (text) => {
    expect(check(text)).toEqual([]);
  });

  test("headings, blank lines and separators add nothing to a list with real numbers", () => {
    expect(one(`S.No,Company,CIN\n1,Foo Ltd,${GOOD}`)).toMatchObject({ number: GOOD, line: 2, status: "valid" });
    expect(one(`CIN\n---\n\n${GOOD}\n...\n2.`)).toMatchObject({ number: GOOD, status: "valid" });
  });
});

describe("stray symbols in several parts of one CIN", () => {
  test("each damaged part is blamed, and only those", () => {
    const result = one("L17110M#1973P#C019786");
    expect(result).toMatchObject({ status: "invalid", number: "L17110M#1973P#C019786", raw: "L17110M#1973P#C019786" });
    expect(result.errors).toEqual([
      "The state code must be letters A–Z only, but “M#” contains “#”.",
      "The company type must be letters A–Z only, but “P#C” contains “#”.",
    ]);
  });

  test("any two characters replaced by “#”", () => {
    const partOf = (index: number) => [1, 6, 8, 12, 15, 21].findIndex((end) => index < end);
    for (let i = 0; i < GOOD.length; i++) {
      for (let j = i + 1; j < GOOD.length; j++) {
        const text = [...GOOD].map((char, index) => (index === i || index === j ? "#" : char)).join("");
        const result = one(text);
        expect(result, text).toMatchObject({ status: "invalid", number: text, raw: text });
        const bad = result.segments.flatMap((segment, index) => (segment.bad ? [index] : []));
        expect(bad, text).toEqual([...new Set([partOf(i), partOf(j)])]);
        expect(result.errors.join(" "), text).not.toContain("missing");
      }
    }
  });

  test("three damaged parts, extra symbols and spaced parts", () => {
    expect(one("L171#0MH19#3PLC01#786").errors).toHaveLength(3);
    expect(one("L17110M#H1973PL#C019786").segments.map((s) => s.text)).toEqual(["L", "17110", "M#H", "1973", "PL#C", "019786"]);
    expect(one("L 17110 M# 1973 P#C 019786").errors).toHaveLength(2);
  });

  test("numbers beside it are still found", () => {
    expect(numbers(`1. L17110M#1973P#C019786, ${GOOD} AAB-1234`)).toEqual(["L17110M#1973P#C019786", GOOD, "AAB-1234"]);
    expect(numbers("L17110M#1973P#C019786 L85110K#1981P#C013115")).toEqual(["L17110M#1973P#C019786", "L85110K#1981P#C013115"]);
    expect(numbers("L00000AN1850PTC000000 & 00000AN1850PTC000000")).toEqual(["L00000AN1850PTC000000", "00000AN1850PTC000000"]);
  });
});

describe("G1: a stray symbol inside an LLPIN", () => {
  test("the whole number is shown and the symbol is named", () => {
    const result = one("AAA-00#1");
    expect(result).toMatchObject({
      status: "invalid", raw: "AAA-00#1", number: "AAA-00#1", suggestion: null,
      errors: ["The last 4 characters must be digits 0–9 only, but “00#1” contains “#”."],
    });
    expect(result.segments.filter((s) => s.bad).map((s) => s.text)).toEqual(["00#1"]);
  });

  test("a symbol in place of any digit, on any line", () => {
    for (const text of ["AAA-#001", "AAA-0#01", "AAA-000#", "BBB-00#1", "AAA00#1", "AAA 00#1"]) {
      expect(one(text).errors.join(" "), text).toContain("contains “#”");
    }
    expect(numbers(`${GOOD}, AAA-00#1, BBB-0#01 AAB-1234`)).toEqual([GOOD, "AAA-00#1", "BBB-0#01", "AAB-1234"]);
  });

  test("other LLPINs are unchanged", () => {
    for (const text of ["AAA-0001", "AAB1234", "AAA 0001", "AAA-0001!"]) expect(one(text).status, text).toBe("valid");
    expect(one("AAA-001").errors).toEqual(["An LLPIN ends with 4 digits, but “001” has 3."]);
  });
});

describe("G2: a symbol is not counted as a digit or letter", () => {
  test.each([
    ["L17110MH1973PLC*019786", "The registration number must be digits 0–9 only, but “*019786” contains “*”."],
    ["L17110MH1973PLC01#786", "The registration number must be digits 0–9 only, but “01#786” contains “#”."],
    ["L17110MH1973P#LC019786", "The company type must be letters A–Z only, but “P#LC” contains “#”."],
    ["L17110MH19#73PLC019786", "The year must be digits 0–9 only, but “19#73” contains “#”."],
    ["AAA-00#01", "The last 4 characters must be digits 0–9 only, but “00#01” contains “#”."],
    ["L17110MH1973PLC0197866", "The registration number needs 6 digits, but “0197866” has 7."],
    ["L17110MH1973PLC*0197866", "The registration number needs 6 digits, but “*0197866” has 7."],
  ])("%s", (text, message) => {
    expect(one(text)).toMatchObject({ status: "invalid", raw: text, errors: [message] });
  });
});

describe("G3: a CIN and an LLPIN joined together", () => {
  test.each([`${GOOD}AAA-0001`, `${GOOD}AAA0001`, `AAA-0001${GOOD}`])("%s", (text) => {
    expect(one(text)).toMatchObject({
      status: "invalid", raw: text, number: text, segments: [{ text, bad: true }], suggestion: null,
      errors: ["This looks like a CIN and an LLPIN joined together. Put each one on its own line."],
    });
  });

  test("with a gap they are still two valid numbers", () => {
    expect(statuses(`${GOOD} AAA-0001`)).toEqual(["valid", "valid"]);
    expect(statuses(`${GOOD}/AAA-0001`)).toEqual(["valid", "valid"]);
  });

  test("numbers beside it are still found", () => {
    expect(numbers(`${GOOD}AAA-0001, AAB-1234`)).toEqual([`${GOOD}AAA-0001`, "AAB-1234"]);
  });
});

describe("lines without letters or digits, in a list with other lines", () => {
  test("symbols and emoji are shown as not valid", () => {
    const results = check(`🙂🙂\n${GOOD}\n₹₹₹\n???`);
    expect(results.map((r) => [r.line, r.status, r.raw])).toEqual([
      [1, "invalid", "🙂🙂"], [2, "valid", GOOD], [3, "invalid", "₹₹₹"], [4, "invalid", "???"],
    ]);
    expect(results[0]?.errors[0]).toContain("No CIN or LLPIN was found here.");
  });

  test.each(["", "   ", "---", "- - -", "–––", "———", "___", "===", "***", "* * *", "...", "~~~", "###", "|---|---|", "+----+", ",,,", '"",""', "\t\t", "───", "•"])(
    "%j is still skipped", (line) => {
      expect(one(`${GOOD}\n${line}`)).toMatchObject({ line: 1, status: "valid" });
    },
  );
});
