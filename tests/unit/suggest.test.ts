import { expect, test } from "vitest";
import { one } from "./helpers";

test.each([
  ["L1711OMH1973PLC019786", "L17110MH1973PLC019786"],
  ["L17110MH1973PLCO19786", "L17110MH1973PLC019786"],
  ["LI7IIOMHI973PLCOI9786", "L17110MH1973PLC019786"],
  ["U17110T51973PLC019786", "U17110TS1973PLC019786"],
  ["U17110W81973PLC019786", "U17110WB1973PLC019786"],
  ["U17110MH1973G01019786", "U17110MH1973GOI019786"],
  ["A8C-1234", "ABC-1234"],
  ["AAA-I2B4", "AAA-1284"],
  ["AAA-O186", "AAA-0186"],
  ["AAA-S186", "AAA-5186"],
])("%s suggests %s but stays invalid", (text, suggestion) => {
  const result = one(text);
  expect(result).toMatchObject({ status: "invalid", suggestion, facts: null });
  expect(result.number).not.toBe(suggestion);
});

test.each([
  ["a short registration number is never padded", "L17110MH1973PLC1978O"],
  ["the fixed number would still be wrong", "L1711OXX1973PLC019786"],
  ["the fixed number would only be check", "L1711OMH1973PTC019786"],
  ["the character is not a look-alike", "L1711XMH1973PLC019786"],
])("no suggestion when %s", (_reason, text) => {
  expect(one(text)).toMatchObject({ status: "invalid", suggestion: null });
});
