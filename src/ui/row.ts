import type { Facts, Result, Status } from "../contract";

export const STATUS_WORDS: Record<Status, string> = { valid: "Valid", check: "Check", invalid: "Not valid" };

const LONGEST_SHOWN = 42;

function el<K extends keyof HTMLElementTagNameMap>(tag: K, className = "", text = ""): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function shorten(text: string): string {
  return text.length > LONGEST_SHOWN ? `${text.slice(0, LONGEST_SHOWN)}…` : text;
}

/** The number split into its parts, with the wrong parts marked. */
function numberCell(result: Result): HTMLElement {
  const cell = el("div", "number-cell");
  const number = el("span", "number");
  const segments = result.segments.length > 0 ? result.segments : [{ text: result.raw, bad: false }];
  const length = segments.reduce((sum, segment) => sum + segment.text.length, 0);

  let room = LONGEST_SHOWN;
  for (const segment of segments) {
    if (room <= 0) break;
    const text = segment.text.slice(0, room);
    room -= text.length;
    if (!text) continue;
    const part = el(segment.bad ? "mark" : "span", segment.bad ? "segment bad" : "segment", text);
    if (/^[^\p{L}\p{N}]+$/u.test(text)) part.classList.add("separator");
    number.append(part);
  }
  if (length > LONGEST_SHOWN) number.lastElementChild?.append("…");
  cell.append(number);

  if (length > LONGEST_SHOWN) {
    cell.append(el("p", "length", `Shortened. ${length.toLocaleString("en-IN")} characters in all.`));
  }
  if (result.repeatOf !== null) cell.append(el("p", "repeat", `Repeat of line ${result.repeatOf}`));
  return cell;
}

function fact(label: string, value: string): HTMLElement {
  const pair = el("div");
  pair.append(el("dt", "", label), el("dd", "", value));
  return pair;
}

function factsCell(facts: Facts): HTMLElement {
  const list = el("dl", "facts");
  if (facts.kind === "LLP") {
    const note = el("div", "note");
    note.append(
      el("dt", "visually-hidden", "State, year and listing"),
      el("dd", "", "An LLPIN does not contain the state, year or listing status."),
    );
    list.append(fact("Kind", "LLP"), fact("Type", facts.type), note);
    return list;
  }
  const state = fact("State", facts.state ?? "Not known");
  if (facts.office) state.lastElementChild?.append(el("span", "office", ` (${facts.office})`));
  list.append(
    fact("Kind", facts.listing ? `${facts.listing} company` : "Company"),
    state,
    fact("Year", facts.year === null ? "Not known" : String(facts.year)),
    fact("Type", facts.type),
  );
  return list;
}

function sentences(className: string, items: string[]): HTMLElement {
  const list = el("ul", className);
  list.append(...items.map((item) => el("li", "", item)));
  return list;
}

export function createRow(result: Result): HTMLLIElement {
  const row = el("li", `row ${result.status}`);
  row.tabIndex = -1;
  const line = el("span", "line");
  line.append(el("span", "line-word", "Line "), String(result.line));
  row.append(line, el("span", "status", STATUS_WORDS[result.status]), numberCell(result));

  if (result.facts) row.append(factsCell(result.facts));

  if (result.errors.length > 0 || result.suggestion !== null) {
    const finding = el("div", "finding");
    if (result.errors.length > 0) finding.append(sentences("problems", result.errors));
    if (result.suggestion !== null) {
      const suggestion = el("div", "suggestion");
      const button = el("button", "button", "Use this number");
      button.type = "button";
      button.dataset.use = result.id;
      button.setAttribute("aria-label", `Use this number: ${shorten(result.suggestion)} on line ${result.line}`);
      suggestion.append("Did you mean ", el("span", "mono", shorten(result.suggestion)), "?", button);
      finding.append(suggestion);
    }
    row.append(finding);
  }
  if (result.warnings.length > 0) row.append(sentences("warnings", result.warnings));
  return row;
}
