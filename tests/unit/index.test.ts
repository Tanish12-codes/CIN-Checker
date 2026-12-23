import { expect, test } from "vitest";
import { checkList } from "../../src/core";

test("empty input gives an empty report", () => {
  expect(checkList("", 2026)).toEqual({
    results: [],
    counts: { all: 0, valid: 0, check: 0, invalid: 0 },
  });
});
