import { describe, expect, test } from "vitest";
import { check, numbers, one, statuses } from "./helpers";

const A = "L17110MH1973PLC019786";
const B = "U65929PY2020PLN008596";

describe("tidying up", () => {
  test.each([
    ["lowercase", "l17110mh1973plc019786"],
    ["spaces between parts", "L17110 MH 1973 PLC 019786"],
    ["spaces inside the last part", "L17110MH1973PLC 019 786"],
    ["uneven spaces inside the last part", "L17110MH1973PLC 0197 86"],
    ["a space between every character", "L 1 7 1 1 0 M H 1 9 7 3 P L C 0 1 9 7 8 6"],
    ["hyphens", "L-17110-MH-1973-PLC-019786"],
    ["bullet", "• L17110MH1973PLC019786"],
    ["dash bullet", "- L17110MH1973PLC019786"],
    ["numbering", "1. L17110MH1973PLC019786"],
    ["bracket numbering", "12) L17110MH1973PLC019786"],
    ["numbering without a space", "1.L17110MH1973PLC019786"],
    ["label", "CIN: L17110MH1973PLC019786"],
    ["label without a space", "CINL17110MH1973PLC019786"],
    ["longer label", "CIN No. - L17110MH1973PLC019786"],
    ["double quotes", '"L17110MH1973PLC019786"'],
    ["curly quotes", "“L17110MH1973PLC019786”"],
    ["invisible characters", "\uFEFFL17110\u200BMH1973\u00ADPLC019786\u200E"],
    ["non-breaking spaces", "L17110\u00A0MH1973PLC019786"],
    ["full-width letters", "Ｌ１７１１０ＭＨ１９７３ＰＬＣ０１９７８６"],
    ["long dashes", "L17110—MH–1973−PLC―019786"],
    ["full stop at the end", "L17110MH1973PLC019786."],
    ["company name before", "Example Mills Ltd L17110MH1973PLC019786"],
    ["company name after", "L17110MH1973PLC019786 Example Mills Ltd"],
  ])("%s", (_name, text) => {
    expect(one(text)).toMatchObject({ number: A, status: "valid" });
  });

  test("raw keeps exactly what was typed", () => {
    expect(one("1. l17110 mh1973—plc019786,").raw).toBe("l17110 mh1973—plc019786");
    expect(one("  ＡＡＡ－1234 ").raw).toBe("ＡＡＡ－1234");
  });

  test("LLPIN label", () => expect(one("LLPIN: aaa-1234").number).toBe("AAA-1234"));
});

describe("lines", () => {
  test("blank lines and headings are skipped but still counted", () => {
    const results = check(`Sr. No.\tCompany Name\tCIN/LLPIN\n\n   \n1\tExample Ltd\t${A}\r\n---\n${B}`);
    expect(results.map((r) => [r.line, r.number])).toEqual([[4, A], [6, B]]);
  });

  test("numbering with nothing after it is skipped", () => expect(numbers(`1.\n2)\n${A}`)).toEqual([A]));

  test("a line with no number is reported once", () => {
    expect(check("hello world")).toMatchObject([{ status: "invalid", number: "", raw: "hello world", facts: null }]);
  });

  test("ids are unique", () => {
    const ids = check(`${A} ${B}\n${A}`).map((r) => r.id);
    expect(new Set(ids).size).toBe(3);
  });
});

describe("several numbers on one line", () => {
  test.each([" ", ", ", ";", "\t", " | ", " / ", " and ", " & "])("separated by %j", (gap) => {
    expect(numbers([A, "AAA-1234", B].join(gap))).toEqual([A, "AAA-1234", B]);
  });

  test("a spreadsheet row", () => {
    expect(numbers(`1,"Example Mills, Limited",${A},Mumbai 400001,01-04-1973,"AAA-1234"`)).toEqual([A, "AAA-1234"]);
  });

  test.each([
    [`${A} L17110MH1973PLC01978`, [A, "L17110MH1973PLC01978"]],
    [`L17110MH1973PLC01978 ${A}`, ["L17110MH1973PLC01978", A]],
    [`${A}, L17110 MH 1973 PLC 01978`, [A, "L17110MH1973PLC01978"]],
    [`${A} AAA-123`, [A, "AAA-123"]],
    [`${A} AAA 1234`, [A, "AAA-1234"]],
    [`AAA-1234 BAA-1234`, ["AAA-1234", "BAA-1234"]],
    [`AAA-1234 17110MH1973PLC019786`, ["AAA-1234", "17110MH1973PLC019786"]],
    [`${A} aab-12`, [A, "AAB-12"]],
    [`${A} AAA-1234-5678`, [A, "AAA-12345678"]],
    [`${A} AND-1234`, [A, "AND-1234"]],
    [`${A} BAC-12345`, [A, "BAC-12345"]],
    [`${A} L 17110 MH X973 PLC 019786`, [A, "L17110MHX973PLC019786"]],
    [`${A} 0AA-1234`, [A, "0AA-1234"]],
    [`${A} 7110MH1973PLC`, [A, "7110MH1973PLC"]],
    [`${A} L17110MH1973`, [A, "L17110MH1973"]],
  ])("reports the good and the broken one: %s", (text, expected) => {
    expect(numbers(text)).toEqual(expected);
  });

  test("numbering after a short number is not used to complete it", () => {
    expect(numbers(`1. L17110MH1973PLC01978 2. ${B}`)).toEqual(["L17110MH1973PLC01978", B]);
    expect(statuses(`1. L17110MH1973PLC01978 2. ${B}`)).toEqual(["invalid", "valid"]);
    expect(one("L17110MH1973PLC01978 2").status).toBe("invalid");
  });

  test("a line of LLPINs is not read as one CIN", () => {
    expect(numbers("AAA-1234 AAB-1235 AAC-1236")).toEqual(["AAA-1234", "AAB-1235", "AAC-1236"]);
    expect(numbers("AAA 1234 AAB 1235 AAC 1236")).toEqual(["AAA-1234", "AAB-1235", "AAC-1236"]);
    expect(numbers("AA-1234 AAB-123 BAC-12345")).toEqual(["AA-1234", "AAB-123", "BAC-12345"]);
  });

  test("two numbers stuck together are not guessed apart", () => {
    expect(one(A + B).status).toBe("invalid");
  });

  test("extra digits after a hyphen are not dropped", () => {
    expect(one(`${A}-7`).status).toBe("invalid");
  });
});

// Damages a number at every position: removes, replaces or inserts one character.
function damaged(number: string): string[] {
  return [...number].flatMap((char, i) => {
    if (char === "-") return [];
    const before = number.slice(0, i);
    const after = number.slice(i + 1);
    return [before + after, ...["X", "7", "O", "0"].flatMap((c) => [before + c + after, before + c + char + after])];
  });
}

test.each([A, "AAA-1234"])("no damaged form of %s is dropped or passed", (number) => {
  for (const text of damaged(number)) {
    for (const line of [`${B} ${text}`, `${text}, ${B}`, `${text}\t${B}`]) {
      const other = check(line).filter((r) => r.number !== B);
      expect(other, line).toHaveLength(1);
      const wellFormed = /^([LU]\d{5}[A-Z]{2}\d{4}[A-Z]{3}\d{6}|[A-Z]{3}-\d{4})$/.test(text);
      if (!wellFormed) expect(other[0]?.status, line).toBe("invalid");
    }
  }
});

describe("things that are not what they seem", () => {
  test.each([
    ["Greek capitals", "L17110ΜΗ1973PLC019786", "The state code must be letters A–Z only"],
    ["Hindi digits", "L१७११०MH1973PLC019786", "The industry code must be typed with the digits 0–9"],
    ["a Cyrillic A", "АAA-1234", "The first 3 characters must be letters A–Z"],
  ])("%s are pointed out", (_name, text, message) => {
    const result = one(text);
    expect(result.status).toBe("invalid");
    expect(result.errors).toHaveLength(1);
    expect(result.errors[0]).toContain(message);
  });

  test.each(["AAA1234AAB1234", "27AAPFU0939F1Z", "123456789012345678901"])("%s is not judged as a CIN", (text) => {
    expect(one(text).errors[0]).toContain("No CIN or LLPIN was found");
  });
});

describe("other identifiers", () => {
  test.each([
    ["27AAPFU0939F1ZV", "GSTIN"], ["AAPFU0939F", "PAN"], ["MUMA12345B", "TAN"], ["00012345", "DIN"], ["F01234", "FCRN"],
  ])("%s is recognised as %s", (text, name) => {
    const result = one(text);
    expect(result).toMatchObject({ number: text, status: "invalid", facts: null });
    expect(result.errors[0]).toContain(name);
  });

  test("are ignored when the line has a CIN or LLPIN, even a broken one", () => {
    expect(numbers(`${A},27AAPFU0939F1ZV,AAPFU0939F,00012345`)).toEqual([A]);
    expect(numbers("L17110MH1973PLC01978,AAPFU0939F")).toEqual(["L17110MH1973PLC01978"]);
  });

  test("ordinary words and dates in a row are not mistaken for an LLPIN", () => {
    expect(numbers(`Ace 2000 Private Limited,${A},Apr 2023,Companies Act 2013,ISO 9001 certified`)).toEqual([A]);
  });
});

describe("spreadsheet rows", () => {
  test("a tab is a column edge, so two columns are never joined into one number", () => {
    expect(one("L17110MH1973PLC\t019786")).toMatchObject({ number: "L17110MH1973PLC", status: "invalid" });
    expect(one("L17110MH1973PLC 019786").status).toBe("valid");
  });

  test("other columns are not mistaken for LLPINs", () => {
    expect(numbers(`${A}\tShop 1234\tAB-12\tUnit 5\tAPR2023\tNov-2023\tAct   2013 rules`)).toEqual([A]);
  });
});

test("numbering is skipped only when nothing follows it", () => {
  expect(numbers(`10.\n 3) \n${A}`)).toEqual([A]);
  expect(one("1) hello").raw).toBe("1) hello");
});

test("a heading with any known words is skipped", () => {
  expect(numbers(`State\tStatus\tType\tYear\tUnlisted\n${A}`)).toEqual([A]);
});

test.each(["27AAPFU0939F1ZV", "AAPFU0939F", "MUMA12345B", "00012345", "F01234"])(
  "%s with an extra character is not named as that identifier", (id) => {
    for (const text of [`7${id}`, `X${id}`, `${id}7`, `${id}X`]) {
      for (const result of check(text)) expect(result.errors.join(), text).not.toContain("looks like");
    }
    expect(one(id).segments).toEqual([{ text: id, bad: true }]);
    expect(one(id).warnings).toEqual([]);
  },
);

test("text without a number has nothing to mark", () => {
  expect(one("hello")).toMatchObject({ segments: [], warnings: [], suggestion: null });
});
