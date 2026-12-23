// The agreement between the logic (src/core) and the page (src/ui).
//
// Functions, and where to import them from:
//   src/core  checkList(text: string, currentYear?: number): Report
//   src/core  toCsv(results: Result[]): string
//   src/core  toTsv(results: Result[]): string
//   src/ui    mountApp(root: HTMLElement): void

/**
 * "valid" means correctly formed. It does not prove the company exists.
 * "check" means the format is correct but something about it is unusual.
 */
export type Status = "valid" | "check" | "invalid";

/** One part of the number. Joining every segment's text gives Result.number. */
export type Segment = { text: string; bad: boolean };

export type Facts = {
  kind: "Company" | "LLP";
  listing: "Listed" | "Unlisted" | null; // null for LLPs
  state: string | null; // null for LLPs
  office: string | null; // RoC office, e.g. "Pune RoC"
  year: number | null; // null for LLPs
  type: string;
};

export type Result = {
  id: string; // unique within one report
  line: number; // line in the pasted text, starting at 1
  raw: string; // this number exactly as it was typed
  number: string; // cleaned number, or "" if no number was found
  status: Status;
  errors: string[]; // plain English; filled only when status is "invalid"
  warnings: string[];
  segments: Segment[];
  facts: Facts | null; // null whenever status is "invalid"
  suggestion: string | null; // a likely correction; never applied for the user
  repeatOf: number | null; // line where the same number first appeared
};

export type Report = {
  results: Result[];
  counts: { all: number; valid: number; check: number; invalid: number };
};
