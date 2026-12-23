import type { Report, Result, Status } from "../contract";
import { checkList, toCsv, toTsv } from "../core";
import { STATES, TYPES } from "../core/codes";
import { fillCodes } from "./reference";
import { replaceNumber } from "./replace";
import { createRow } from "./row";

type Filter = "all" | Status;

const EXAMPLE = [
  "L17110MH1973PLC019786",
  "U72900KA2010PTC086596",
  "L1711OMH1973PLC019786",
  "L72900KA2010PTC086596",
  "AAB-1234",
].join("\n");

const FILTER_WORDS: Record<Filter, string> = { all: "All", valid: "Valid", check: "Check", invalid: "Not valid" };
const BATCH = 100;
const SHORT_TEXT = 5_000; // characters that can be checked on every keystroke
const LONG_TEXT_PAUSE = 250;
const ANNOUNCE_PAUSE = 1_000;

const format = (count: number) => count.toLocaleString("en-IN");
const plural = (count: number, word: string) => `${format(count)} ${word}${count === 1 ? "" : "s"}`;

export function mountApp(root: HTMLElement): void {
  const find = <T extends HTMLElement>(id: string): T => {
    const node = root.querySelector<T>(`#${id}`);
    if (!node) throw new Error(`index.html is missing #${id}`);
    return node;
  };

  const input = find<HTMLTextAreaElement>("numbers");
  const undo = find<HTMLButtonElement>("undo");
  const entryStatus = find("entry-status");
  const entrySummary = find("entry-summary"); // for the eye only: #summary is the one read aloud
  const guide = find("guide");
  const results = find("results");
  const resultsTitle = find("results-title");
  const summary = find("summary");
  const rows = find("rows");
  const factHeadings = find("fact-headings");
  const problemHeading = find("problem-heading");
  const noMatches = find("no-matches");
  const more = find("more");
  const moreStatus = find("more-status");
  const exportStatus = find("export-status");
  const manualCopy = find("manual-copy");
  const manualText = find<HTMLTextAreaElement>("manual-text");
  const copy = find<HTMLButtonElement>("copy");
  const filters = [...root.querySelectorAll<HTMLButtonElement>("[data-filter]")];

  let report: Report = checkList("");
  let filter: Filter = "all";
  let limit = BATCH;
  let shown = new Map<string, HTMLLIElement>();
  let previousText: string | null = null;
  let checkTimer = 0;
  let announceTimer = 0;

  const matching = (): Result[] =>
    filter === "all" ? report.results : report.results.filter((result) => result.status === filter);

  /** Draw up to `limit` rows, keeping the rows that have not changed. */
  function draw(): void {
    const list = matching();
    const next = new Map<string, HTMLLIElement>();
    const nodes = list.slice(0, limit).map((result) => {
      const key = JSON.stringify(result);
      const node = shown.get(key) ?? createRow(result);
      next.set(key, node);
      return node;
    });
    nodes.forEach((node, index) => {
      if (rows.children[index] !== node) rows.insertBefore(node, rows.children[index] ?? null);
    });
    while (rows.children.length > nodes.length) rows.lastElementChild?.remove();
    shown = next;

    for (const button of filters) {
      const name = button.dataset.filter as Filter;
      button.setAttribute("aria-pressed", String(name === filter));
      const count = button.querySelector(".count");
      if (count) count.textContent = format(report.counts[name]);
    }
    const empty = report.results.length === 0;
    guide.hidden = !empty;
    results.hidden = empty;
    // With only wrong numbers on show, headings such as "State" would sit over nothing.
    const anyFacts = list.some((result) => result.facts !== null);
    factHeadings.hidden = !anyFacts;
    problemHeading.hidden = anyFacts || list.length === 0;
    rows.hidden = list.length === 0;
    noMatches.hidden = list.length > 0;
    noMatches.textContent = `No numbers are marked “${FILTER_WORDS[filter]}”.`;
    more.hidden = list.length <= limit;
    moreStatus.textContent = `Showing ${format(Math.min(limit, list.length))} of ${format(list.length)}`;
  }

  function countsInWords(): string {
    const { all, valid, check, invalid } = report.counts;
    if (all === 0) return "";
    if (report.results.every((result) => result.number === "")) return "No CIN or LLPIN was found.";
    return `${plural(all, "number")}: ${format(valid)} valid, ${format(check)} to check, ${format(invalid)} not valid.`;
  }

  function announce(): void {
    entrySummary.textContent = countsInWords();
    window.clearTimeout(announceTimer);
    announceTimer = window.setTimeout(() => {
      summary.textContent = countsInWords();
    }, ANNOUNCE_PAUSE);
  }

  function checkNow(): void {
    window.clearTimeout(checkTimer);
    checkTimer = 0;
    report = checkList(input.value);
    exportStatus.textContent = "";
    manualCopy.hidden = true;
    draw();
    announce();
  }

  /** Finish a check that is waiting for a pause in typing, so actions never use old results. */
  function catchUp(): void {
    if (checkTimer !== 0) checkNow();
  }

  function forgetUndo(): void {
    previousText = null;
    undo.hidden = true;
    entryStatus.textContent = "";
  }

  /** Change the text for the user, and let them take it back. */
  function setText(text: string, message: string): void {
    const before = input.value;
    input.value = text;
    checkNow();
    entryStatus.textContent = message;
    // Pressing "Try an example" twice changes nothing the second time, so keep the text saved the first time.
    if (text === before) return;
    previousText = before;
    undo.hidden = before === "";
  }

  function showResults(): void {
    if (report.results.length === 0 || window.matchMedia("(min-width: 48rem)").matches) return;
    // Close the on-screen keyboard, which would cover the results.
    if (window.matchMedia("(pointer: coarse)").matches) input.blur();
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    results.scrollIntoView({ block: "start", behavior: still ? "auto" : "smooth" });
  }

  let pasted = false;
  input.addEventListener("paste", () => { pasted = true; });
  input.addEventListener("input", () => {
    forgetUndo();
    window.clearTimeout(checkTimer);
    if (pasted || input.value.length <= SHORT_TEXT) {
      checkNow();
      if (pasted) showResults();
    } else {
      checkTimer = window.setTimeout(checkNow, LONG_TEXT_PAUSE);
    }
    pasted = false;
  });

  find("example").addEventListener("click", () => {
    filter = "all";
    limit = BATCH;
    setText(EXAMPLE, "Example added.");
    showResults();
  });

  find("clear").addEventListener("click", () => {
    if (input.value !== "") {
      filter = "all";
      limit = BATCH;
      setText("", "Cleared.");
    }
    input.focus();
  });

  undo.addEventListener("click", () => {
    if (previousText === null) return;
    input.value = previousText;
    forgetUndo();
    checkNow();
    entryStatus.textContent = "Undone.";
    input.focus();
  });

  for (const button of filters) {
    button.addEventListener("click", () => {
      catchUp();
      filter = button.dataset.filter as Filter;
      limit = BATCH;
      exportStatus.textContent = "";
      manualCopy.hidden = true;
      draw();
    });
  }

  rows.addEventListener("click", (event) => {
    const button = (event.target as Element).closest<HTMLButtonElement>("[data-use]");
    const target = button && report.results.find((result) => result.id === button.dataset.use);
    if (!target || target.suggestion === null) return;
    const text = replaceNumber(input.value, report.results, target, target.suggestion);
    if (text === null) {
      entryStatus.textContent = "That number has changed. Check the list and try again.";
      return;
    }
    const position = [...rows.children].indexOf(button.closest("li") as Element);
    setText(text, `Line ${target.line} changed to ${target.suggestion}.`);
    // The button has gone, so keep the keyboard where the person was working.
    const row = rows.children[Math.min(position, rows.children.length - 1)];
    (row instanceof HTMLElement ? row : resultsTitle).focus({ preventScroll: true });
  });

  find("more-button").addEventListener("click", () => {
    catchUp();
    const firstNew = limit;
    limit += BATCH;
    draw();
    const row = rows.children[firstNew];
    if (row instanceof HTMLElement) row.focus({ preventScroll: true });
  });

  const exported = (count: number) => `${plural(count, "row")}${filter === "all" ? "" : ` marked “${FILTER_WORDS[filter]}”`}`;

  copy.addEventListener("click", async () => {
    catchUp();
    const list = matching();
    const table = toTsv(list);
    try {
      await navigator.clipboard.writeText(table);
      manualCopy.hidden = true;
      exportStatus.textContent = `Copied ${exported(list.length)}. Paste into Excel or Google Sheets.`;
    } catch {
      exportStatus.textContent = "";
      manualCopy.hidden = false;
      manualText.value = table;
      manualText.focus();
      manualText.select();
      manualText.scrollTo(0, 0);
    }
  });

  find("manual-close").addEventListener("click", () => {
    manualCopy.hidden = true;
    copy.focus();
  });

  find("download").addEventListener("click", () => {
    catchUp();
    const list = matching();
    const url = URL.createObjectURL(new Blob([toCsv(list)], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "cin-llpin-results.csv";
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
    exportStatus.textContent = `Downloaded ${exported(list.length)} as cin-llpin-results.csv.`;
  });

  fillCodes(
    find("state-codes"),
    Object.entries(STATES).map(([code, { state, office }]) => ({ code, name: office ? `${state} (${office})` : state })),
  );
  fillCodes(find("type-codes"), Object.entries(TYPES).map(([code, { name }]) => ({ code, name })));

  // Some browsers restore typed text after a reload.
  if (input.value !== "") checkNow();
}
