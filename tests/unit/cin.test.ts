import { describe, expect, test } from "vitest";
import { checkList } from "../../src/core";
import { STATES, TYPES } from "../../src/core/codes";
import { one } from "./helpers";

const GOOD = "L17110MH1973PLC019786";

describe("correctly formed CINs", () => {
  test.each([
    "L17110MH1973PLC019786", "L99999MH1863PLC000002", "U65929PY2020PLN008596", "L26942HR1958FLC042301",
    "U92410GJ1973GAP002446", "U05004LD1987GOI004937", "U15490LH2022PTC011306", "U63110DC2026PTC473258",
    "U28192MR2026PTC473804", "U62020UW2026PTC256589", "U46900WR2026PTC297621", "U62013PN2023PTC218650",
    "U72900TZ2019PTC032475",
  ])("%s is valid", (cin) => {
    expect(one(cin)).toMatchObject({ number: cin, status: "valid", errors: [], warnings: [], suggestion: null });
  });

  test("gives the facts", () => {
    expect(one(GOOD).facts).toEqual({
      kind: "Company", listing: "Listed", state: "Maharashtra", office: null, year: 1973, type: "Public limited company",
    });
    expect(one("U62013PN2023PTC218650").facts).toMatchObject({
      listing: "Unlisted", state: "Maharashtra", office: "Pune RoC", year: 2023,
    });
  });

  test("every state and type code is accepted", () => {
    for (const code of Object.keys(STATES)) expect(one(`U17110${code}1973PLC019786`).status).toBe("valid");
    for (const code of Object.keys(TYPES)) expect(one(`U17110MH1973${code}019786`).status).toBe("valid");
  });

  test("the code tables have the agreed size", () => {
    expect(Object.keys(STATES)).toHaveLength(47);
    expect(Object.keys(TYPES)).toHaveLength(13);
  });
});

describe("errors", () => {
  test.each([
    ["X17110MH1973PLC019786", "The first letter must be L (listed) or U (unlisted), but this has “X”."],
    ["17110MH1973PLC019786", "The first letter is missing. It must be L (listed) or U (unlisted)."],
    ["L1711MH1973PLC019786", "The industry code needs 5 digits, but “1711” has 4."],
    ["L17X10MH1973PLC019786", "The industry code must be digits 0–9 only, but “17X10” contains “X”."],
    ["L17110M1973PLC019786", "The state code needs 2 letters, but “M” has 1."],
    ["L17110XX1973PLC019786", "“XX” is not a known state or RoC code."],
    ["L17110MH197PLC019786", "The year needs 4 digits, but “197” has 3."],
    ["L17110MH19733PLC019786", "The year needs 4 digits, but “19733” has 5."],
    ["L17110MH2027PLC019786", "The year 2027 is in the future."],
    ["L17110MH1849PLC019786", "The year 1849 is too early. India's first companies law was passed in 1850."],
    ["L17110MH1973PL019786", "The company type needs 3 letters, but “PL” has 2."],
    ["L17110MH1973XYZ019786", "“XYZ” is not a known company type code."],
    ["L17110MH1973PLC01978", "The registration number needs 6 digits, but “01978” has 5."],
    ["L17110MH1973PLC0197861", "The registration number needs 6 digits, but “0197861” has 7."],
    ["L17110MH1973PLC019786X", "The registration number needs 6 digits, but “019786X” has 7."],
    ["L17110MH1973PLC", "The registration number is missing. It needs 6 digits."],
    ["L17110MH1973PLC01978A", "The registration number must be digits 0–9 only, but “01978A” contains “A”."],
  ])("%s", (cin, message) => {
    const result = one(cin);
    expect(result.status).toBe("invalid");
    expect(result.errors).toEqual([message]);
    expect(result.facts).toBeNull();
  });

  test("reports every problem at once", () => {
    expect(one("X17110QQ2050ABC019786").errors).toHaveLength(4);
    expect(one("L17110MH19733PLC01978").errors).toEqual([
      "The year needs 4 digits, but “19733” has 5.",
      "The registration number needs 6 digits, but “01978” has 5.",
    ]);
  });

  test("two wrong lengths that still add up to 21 characters", () => {
    expect(one("L1711MH1973PLC0197861").errors).toEqual([
      "The industry code needs 5 digits, but “1711” has 4.",
      "The registration number needs 6 digits, but “0197861” has 7.",
    ]);
  });

  test("a number too jumbled to split gets a length error", () => {
    expect(one("L171101973PLC019786").errors).toEqual([
      "A CIN has 21 characters, but this has 19. Its parts could not be told apart.",
    ]);
  });

  test("the year limits are inclusive", () => {
    expect(one("L17110MH1850PLC019786").status).toBe("valid");
    expect(one("L17110MH2026PLC019786").status).toBe("valid");
    expect(checkList("L17110MH2026PLC019786", 2025).results[0]?.status).toBe("invalid");
  });

  test.each([
    ["U17110CG2001PTC019786", "“CG” is not a CIN state code. Chhattisgarh is “CT”."],
    ["U17110UK2001PTC019786", "“UK” is not a CIN state code. Uttarakhand is “UT”."],
    ["U17110MH2001PVT019786", "“PVT” is not a CIN company type. Private limited company is “PTC”."],
    ["U17110MH2001LTD019786", "“LTD” is not a CIN company type. Public limited company is “PLC”."],
  ])("hints at the right code for %s", (cin, message) => {
    expect(one(cin)).toMatchObject({ errors: [message], suggestion: null });
  });
});

describe("unusual but correctly formed", () => {
  test.each(["PTC", "OPC", "NPL", "FTC", "GAT", "ULT"])("listed %s is check", (type) => {
    const result = one(`L17110MH1973${type}019786`);
    expect(result.status).toBe("check");
    expect(result.warnings).toHaveLength(1);
    expect(result.facts).not.toBeNull();
  });

  test("registration number 000000 is check", () => {
    expect(one("U17110MH1973PLC000000").status).toBe("check");
  });

  test("an error outranks a warning", () => {
    expect(one("L17110XX1973PTC000000").status).toBe("invalid");
  });
});

describe("segments", () => {
  test("mark the bad part and join back into the number", () => {
    const result = one("L17110MH1973PLC01978");
    expect(result.segments.filter((s) => s.bad)).toEqual([{ text: "01978", bad: true }]);
    expect(result.segments.map((s) => s.text).join("")).toBe(result.number);
  });
});

test.each([
  ["PN", "Maharashtra", "Pune RoC"], ["TZ", "Tamil Nadu", "Coimbatore RoC"], ["DC", "Delhi", "Delhi-II RoC"],
  ["MR", "Maharashtra", "Mumbai-II RoC"], ["ME", "Maharashtra", "Nagpur RoC"], ["UW", "Uttar Pradesh", "Noida RoC"],
  ["WR", "West Bengal", "Kolkata-II RoC"],
])("%s is %s, %s", (code, state, office) => {
  expect(one(`U17110${code}2026PTC019786`).facts).toMatchObject({ state, office });
});

test.each(["PLC", "GOI", "SGC", "FLC", "PLN", "GAP", "ULL"])("a listed %s is not unusual", (type) => {
  expect(one(`L17110MH1973${type}019786`)).toMatchObject({ status: "valid", warnings: [] });
});

test("warnings say what is unusual", () => {
  expect(one("L17110MH1973PTC000000").warnings).toEqual([
    "This is marked listed (L), but “PTC” (Private limited company) cannot offer shares to the public.",
    "The registration number is 000000, which is unusual.",
  ]);
});

test("two wrong characters in one part are both named", () => {
  expect(one("L1X1Y0MH1973PLC019786").errors).toEqual([
    "The industry code must be digits 0–9 only, but “1X1Y0” contains “X” and “Y”.",
  ]);
});

test("look-alikes in neighbouring parts do not shift the blame", () => {
  const result = one("L1711OT51973PLC019786");
  expect(result.segments.filter((s) => s.bad).map((s) => s.text)).toEqual(["1711O", "T5"]);
  expect(result.suggestion).toBe("L17110TS1973PLC019786");
});

test("a number that cannot be split is marked as a whole", () => {
  expect(one("L171101973PLC019786")).toMatchObject({
    segments: [{ text: "L171101973PLC019786", bad: true }], warnings: [],
  });
});
