// Tidies one line: capital letters, ordinary spaces and hyphens, no invisible characters.

export type CleanLine = {
  original: string;
  text: string;
  /** starts[i] is where text[i] came from in the original line. */
  starts: number[];
};

export function cleanLine(original: string): CleanLine {
  let text = "";
  const starts: number[] = [];
  let position = 0;

  for (const char of original) {
    const cleaned = cleanChar(char);
    for (let i = 0; i < cleaned.length; i++) starts.push(position);
    text += cleaned;
    position += char.length;
  }
  return { original, text, starts };
}

/** The original typing behind text.slice(start, end). */
export function originalText(line: CleanLine, start: number, end: number): string {
  return line.original.slice(line.starts[start], line.starts[end] ?? line.original.length).trim();
}

function cleanChar(char: string): string {
  if (char >= "!" && char <= "~") return char.toUpperCase(); // ordinary keyboard characters
  if (char === " " || char === "\t") return char;
  if (/\p{Cf}|\p{Mn}/u.test(char)) return ""; // invisible characters and combining marks
  if (/\p{Pd}|\u2212/u.test(char)) return "-"; // long dashes and the minus sign
  if (/\s/.test(char)) return " ";
  return char.normalize("NFKC").toUpperCase(); // full-width letters become ordinary ones
}

/** Keeps only letters and digits, including foreign ones, so that they can be reported. */
export function compact(text: string): string {
  return text.replace(/[^\p{L}\p{N}]/gu, "");
}
