export const formats = ["По времени", "Список", "Текст"] as const;
export type Format = typeof formats[number];
const timed = /^((?:[01]\d|2[0-3]):[0-5]\d) [-✓] /;
const numbered = /^\d+[.✓] /;

export function detect(text: string): Format {
  const lines = text.split("\n");
  if (lines.every(line => timed.test(line))) return "По времени";
  if (lines.every(line => numbered.test(line))) return "Список";
  return "Текст";
}

export function parse(text: string, format: Format) {
  return text.split("\n").map((line, index) => ({
    time: timed.exec(line)?.[1] ?? String((9 + index) % 24).padStart(2, "0") + ":00",
    completed: /^(?:\d+:\d+ |\d+)✓ /.test(line),
    body: format === "Текст" ? line : line.replace(format === "Список" ? numbered : timed, ""),
  }));
}

// Store completion in the delimiter so existing plans and backups keep their text format.
export function toggleLine(line: string) {
  if (timed.test(line)) return line.replace(/ [-✓] /, line[6] === "✓" ? " - " : " ✓ ");
  return line.replace(/^([0-9]+)([.✓]) /, (_, number, mark) => number + (mark === "✓" ? ". " : "✓ "));
}

export function planItems(text: string) {
  const format = detect(text);
  return format === "Текст" ? [] : parse(text, format);
}
