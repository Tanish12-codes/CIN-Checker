export type Code = { code: string; name: string };

/** Fill one list of codes. All text is set as text, never as HTML. */
export function fillCodes(list: HTMLElement, codes: readonly Code[]): void {
  list.replaceChildren(
    ...codes.map(({ code, name }) => {
      const pair = document.createElement("div");
      const term = document.createElement("dt");
      const meaning = document.createElement("dd");
      term.textContent = code;
      meaning.textContent = name;
      pair.append(term, meaning);
      return pair;
    }),
  );
}
