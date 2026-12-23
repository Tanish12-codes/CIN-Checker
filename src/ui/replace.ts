import type { Result } from "../contract";

/**
 * Replace one number in the pasted text and leave everything else alone.
 * A line can hold several numbers, even the same one twice, so this walks the
 * line's results in order to find the right occurrence. Returns null if the
 * text no longer matches the results.
 */
export function replaceNumber(text: string, results: Result[], target: Result, replacement: string): string | null {
  // Same line breaks as checkList. The brackets keep each break in the list, so lines are at even positions.
  const pieces = text.split(/(\r\n|[\n\r\u2028\u2029])/);
  const at = (target.line - 1) * 2;
  const line = pieces[at];
  if (line === undefined || target.raw === "") return null;

  let from = 0;
  for (const result of results) {
    if (result.line !== target.line) continue;
    const start = line.indexOf(result.raw, from);
    if (start < 0) return null;
    from = start + result.raw.length;
    if (result.id === target.id) {
      pieces[at] = line.slice(0, start) + replacement + line.slice(from);
      return pieces.join("");
    }
  }
  return null;
}
