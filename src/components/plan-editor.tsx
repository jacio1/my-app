import { useState } from "react";
import { Plus, Minus } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";

const formats = ["По времени", "Список", "Текст"] as const;
type Format = typeof formats[number];
const timed = /^((?:[01]\d|2[0-3]):[0-5]\d) - /;
const numbered = /^\d+\. /;

function detect(text: string): Format {
  const lines = text.split("\n");
  if (lines.every(line => timed.test(line))) return "По времени";
  if (lines.every(line => numbered.test(line))) return "Список";
  return "Текст";
}

function parse(text: string, format: Format) {
  return text.split("\n").map((line, index) => ({
    time: timed.exec(line)?.[1] ?? String((9 + index) % 24).padStart(2, "0") + ":00",
    body: format === "Текст" ? line : line.replace(format === "Список" ? numbered : timed, ""),
  }));
}

export function PlanEditor({ text, onChange }: { text: string; onChange: (text: string) => void }) {
  const [format, setFormat] = useState(() => detect(text));
  const [rows, setRows] = useState(() => parse(text, format));

  function appendRow() {
    const lastHour = Number(rows.at(-1)?.time.slice(0, 2));
    const time = String((lastHour + 1) % 24).padStart(2, "0") + ":00";
    update([...rows, { time, body: "" }]);
  }

  function update(next: typeof rows, mode = format) {
    setRows(next);
    onChange(next.filter(row => row.body.trim()).map((row, index) =>
      mode === "Список" ? `${index + 1}. ${row.body}` : `${row.time} - ${row.body}`
    ).join("\n"));
  }

  function switchFormat(mode: Format) {
    if (mode === format) return;
    if (mode !== "Текст") {
      const next = format === "Текст" ? parse(text, detect(text)) : rows;
      update(next, mode);
    }
    setFormat(mode);
  }

  return (
    <div className="grid min-w-0 gap-3">
      <div className="flex rounded-full bg-background p-1">
        {formats.map(mode => (
          <button type="button" key={mode} aria-pressed={format === mode} onClick={() => switchFormat(mode)}
            className="min-h-10 flex-1 rounded-full text-xs font-medium aria-pressed:bg-primary aria-pressed:text-primary-foreground">{mode}</button>
        ))}
      </div>
      {format === "Текст" ? (
        <Textarea aria-label="Текст плана" placeholder="Что запланировано?" required maxLength={100000} rows={6} value={text} onChange={event => onChange(event.target.value)} />
      ) : (
        <>
          {rows.map((row, index) => (
            <div key={index} className="flex min-w-0 items-center gap-2">
              {format === "По времени" ? (
                <Input type="time" required aria-label={`Время ${index + 1}`} className="w-24 shrink-0 px-1 text-primary"
                  value={row.time} onChange={event => update(rows.with(index, { ...row, time: event.target.value }))} />
              ) : <span className="text-primary">{index + 1}.</span>}
              <Input aria-label={`Пункт ${index + 1}`} placeholder="Что сделать?" value={row.body}
                onChange={event => update(rows.with(index, { ...row, body: event.target.value }))} />
              <button type="button" aria-label={`Удалить пункт ${index + 1}`} className="p-2 text-muted-foreground"
                onClick={() => update(rows.length === 1 ? parse("", format) : rows.filter((_, i) => i !== index))}><Minus className="size-4" /></button>
            </div>
          ))}
          <button type="button" className="flex items-center gap-2 py-2 text-primary" onClick={appendRow}>
            <Plus className="size-4" />Добавить пункт
          </button>
        </>
      )}
      {text.length > 100000 && <p role="alert">Максимум 100 000 символов</p>}
    </div>
  );
}
