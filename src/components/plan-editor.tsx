import { useLayoutEffect, useRef, useState } from "react";
import { AlignLeft, Clock3, ListOrdered, Plus, Minus } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";

import { detect, formats, parse, type Format } from "@/lib/plan-items";

const modeIcons = { "По времени": Clock3, "Список": ListOrdered, "Текст": AlignLeft };

export function PlanEditor({ text, onChange }: { text: string; onChange: (text: string) => void }) {
  const [format, setFormat] = useState(() => detect(text));
  const [rows, setRows] = useState(() => parse(text, format));
  const lastInput = useRef<HTMLInputElement>(null);
  const focusNewRow = useRef(false);

  useLayoutEffect(() => {
    if (!focusNewRow.current) return;
    focusNewRow.current = false;
    lastInput.current?.focus({ preventScroll: true });
    lastInput.current?.scrollIntoView({ block: "nearest" });
  }, [rows.length]);

  function appendRow() {
    focusNewRow.current = true;
    const lastHour = Number(rows.at(-1)?.time.slice(0, 2));
    const time = String((lastHour + 1) % 24).padStart(2, "0") + ":00";
    update([...rows, { time, body: "", completed: false }]);
  }

  function update(next: typeof rows, mode = format) {
    setRows(next);
    onChange(next.filter(row => row.body.trim()).map((row, index) =>
      mode === "Список" ? `${index + 1}${row.completed ? "✓" : "."} ${row.body}` : `${row.time} ${row.completed ? "✓" : "-"} ${row.body}`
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
      <div className="flex gap-0.5 rounded-full bg-background p-1" role="group" aria-label="Формат плана">
        {formats.map(mode => {
          const Icon = modeIcons[mode];
          return (
            <button type="button" key={mode} aria-pressed={format === mode} onClick={() => switchFormat(mode)}
              className="flex min-h-11 grow items-center justify-center gap-1.5 rounded-full px-1.5 text-[13px] font-medium text-muted-foreground transition-colors hover:bg-white/5 aria-pressed:bg-primary aria-pressed:text-primary-foreground sm:text-sm">
              <Icon aria-hidden className="hidden size-4 sm:block" />{mode}
            </button>
          );
        })}
      </div>
      {format === "Текст" ? (
        <Textarea aria-label="Текст плана" placeholder="Что запланировано?" required maxLength={100000} rows={6} value={text} onChange={event => onChange(event.target.value)} />
      ) : (
        <>
          {rows.map((row, index) => (
            <div key={index} className="flex min-w-0 items-center gap-1.5">
              {format === "По времени" ? (
                <Input type="time" required aria-label={`Время ${index + 1}`} className="w-24 shrink-0 scroll-mb-[calc(6rem+env(safe-area-inset-bottom))] bg-primary/10 px-1 text-center text-primary tabular-nums"
                  value={row.time} onChange={event => update(rows.with(index, { ...row, time: event.target.value }))} />
              ) : <span className="min-w-6 text-center text-sm font-medium text-primary tabular-nums">{index + 1}.</span>}
              <Input ref={index === rows.length - 1 ? lastInput : undefined}
                className="flex-1 scroll-mb-[calc(6rem+env(safe-area-inset-bottom))] px-3" aria-label={`Пункт ${index + 1}`} placeholder="Что сделать?" value={row.body}
                name={`step-${index}`}
                enterKeyHint="next"
                onKeyDown={event => {
                  if (event.key !== "Enter" || event.nativeEvent.isComposing) return;
                  event.preventDefault();
                  const next = event.currentTarget.form?.elements.namedItem(`step-${index + 1}`);
                  if (next instanceof HTMLInputElement) next.focus();
                  else if (row.body.trim()) appendRow();
                }}
                onChange={event => update(rows.with(index, { ...row, body: event.target.value }))} />
              <button type="button" aria-label={`Удалить пункт ${index + 1}`} className="grid size-11 shrink-0 place-items-center rounded-full text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                onClick={() => update(rows.length === 1 ? parse("", format) : rows.filter((_, i) => i !== index))}><Minus className="size-4" /></button>
            </div>
          ))}
          <button type="button" className="sticky bottom-0 z-10 flex min-h-12 items-center justify-center gap-2 rounded-full bg-secondary font-medium text-primary shadow-[0_0_0_6px_var(--card)] transition-colors hover:bg-accent" onClick={appendRow}>
            <Plus className="size-5" />Добавить пункт
          </button>
        </>
      )}
      {text.length > 100000 && <p role="alert">Максимум 100 000 символов</p>}
    </div>
  );
}
