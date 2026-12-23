import type { Facts, Report, Result, Segment } from "../contract";
import type { Code } from "./reference";

// Stand-in data so the page can be built before the logic is merged.
// It looks lines up in a fixed list. It does not check anything.

type Entry = Pick<Result, "status" | "segments"> & Partial<Pick<Result, "errors" | "warnings" | "facts" | "suggestion">>;

const split = (text: string): Segment[] =>
  text.split(" ").map((part) => ({ text: part.replace("!", ""), bad: part.startsWith("!") }));

const company = (listing: Facts["listing"], state: string, year: number, type: string, office: string | null = null): Facts => ({
  kind: "Company", listing, state, office, year, type,
});
const llp: Facts = { kind: "LLP", listing: null, state: null, office: null, year: null, type: "Limited liability partnership" };

const known: Record<string, Entry> = {
  L17110MH1973PLC019786: { status: "valid", segments: split("L 17110 MH 1973 PLC 019786"), facts: company("Listed", "Maharashtra", 1973, "Public limited company") },
  U72900KA2010PTC086596: { status: "valid", segments: split("U 72900 KA 2010 PTC 086596"), facts: company("Unlisted", "Karnataka", 2010, "Private limited company") },
  U72900PN2010PTC136524: { status: "valid", segments: split("U 72900 PN 2010 PTC 136524"), facts: company("Unlisted", "Maharashtra", 2010, "Private limited company", "Pune RoC") },
  "AAB-1234": { status: "valid", segments: split("AAB - 1234"), facts: llp },
  "AAA-0001": { status: "valid", segments: split("AAA - 0001"), facts: llp },
  L72900KA2010PTC086596: {
    status: "check", segments: split("L 72900 KA 2010 PTC 086596"),
    facts: company("Listed", "Karnataka", 2010, "Private limited company"),
    warnings: ["This number says the company is both listed and private. Private companies cannot be listed."],
  },
  L1711OMH1973PLC019786: {
    status: "invalid", segments: split("L !1711O MH 1973 PLC 019786"),
    errors: ["The industry code has the letter O where a digit should be."], suggestion: "L17110MH1973PLC019786",
  },
  U72900ZZ2010PTC086596: { status: "invalid", segments: split("U 72900 !ZZ 2010 PTC 086596"), errors: ["ZZ is not a state code."] },
  "AAB-12E4": { status: "invalid", segments: split("AAB - !12E4"), errors: ["The last four characters of an LLPIN must be digits."] },
};

export function checkList(text: string): Report {
  const results: Result[] = [];
  const firstSeen = new Map<string, number>();
  text.split("\n").forEach((typed, index) => {
    const raw = typed.trim();
    if (!raw) return;
    const entry: Entry = known[raw] ?? {
      status: "invalid",
      segments: [{ text: raw, bad: true }],
      errors: [`This has ${raw.length} characters. A CIN has 21 and an LLPIN has 7.`],
    };
    const line = index + 1;
    results.push({
      id: String(line), line, raw, number: entry.segments.map((s) => s.text).join(""),
      status: entry.status, segments: entry.segments, errors: entry.errors ?? [], warnings: entry.warnings ?? [],
      facts: entry.facts ?? null, suggestion: entry.suggestion ?? null, repeatOf: firstSeen.get(raw) ?? null,
    });
    if (!firstSeen.has(raw)) firstSeen.set(raw, line);
  });
  const count = (status: Result["status"]) => results.filter((r) => r.status === status).length;
  return { results, counts: { all: results.length, valid: count("valid"), check: count("check"), invalid: count("invalid") } };
}

const cells = (r: Result) => [r.line, r.number, r.status, r.facts?.state ?? "", r.facts?.year ?? "", r.facts?.type ?? "", r.errors.join(" ")];
export const toCsv = (results: Result[]): string => results.map((r) => cells(r).map((c) => `"${c}"`).join(",")).join("\r\n");
export const toTsv = (results: Result[]): string => results.map((r) => cells(r).join("\t")).join("\n");

export const states: Code[] = [
  { code: "DL", name: "Delhi" }, { code: "KA", name: "Karnataka" }, { code: "MH", name: "Maharashtra" }, { code: "TN", name: "Tamil Nadu" },
];
export const types: Code[] = [
  { code: "PLC", name: "Public limited company" }, { code: "PTC", name: "Private limited company" },
];
