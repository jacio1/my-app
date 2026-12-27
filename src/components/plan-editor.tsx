import { useLayoutEffect, useRef, useState } from "react";
import { Plus, Minus } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";

import { detect, formats, parse, type Format } from "@/lib/plan-items";

export function PlanEditor({ text, onChange }: { text: string; onChange: (text: string) => void }) {
  const [format, setFormat] = useState(() => detect(text));
  const [rows, setRows] = useState(() => parse(text, format));
  const addButton = useRef<HTMLButtonElement>(null);
  const lastInput = useRef<HTMLInputElement>(null);
  const focusNewRow = useRef(false);

  useLayoutEffect(() => {
    const dialog = addButton.current?.closest<HTMLElement>('[role="dialog"]');
    const viewport = window.visualViewport;
    if (!dialog || !viewport) return;

    // On iOS the keyboard resizes the visual viewport without resizing the page.
    function fitEditor(event?: Event) {
      if (!dialog || !viewport) return;
      dialog.style.transitionProperty = "opacity, transform";
      dialog.style.maxHeight = `${viewport.height - 16}px`;
      dialog.style.top = `${viewport.offsetTop + viewport.height}px`;
      dialog.style.bottom = "auto";
      dialog.style.translate = "-50% -100%";
      if (event?.type === "resize" && dialog.contains(document.activeElement)) {
        document.activeElement?.scrollIntoView({ block: "nearest" });
      }
    }

    if (!window.matchMedia("(pointer: coarse)").matches) return;
    fitEditor();
    viewport.addEventListener("resize", fitEditor);
    viewport.addEventListener("scroll", fitEditor);
    return () => {
      viewport.removeEventListener("resize", fitEditor);
      viewport.removeEventListener("scroll", fitEditor);
      for (const property of ["transition-property", "max-height", "top", "bottom", "translate"]) {
        dialog.style.removeProperty(property);
      }
    };
  }, [format]);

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
                <Input type="time" required aria-label={`Время ${index + 1}`} className="w-24 shrink-0 scroll-mb-[calc(6rem+env(safe-area-inset-bottom))] px-1 text-primary"
                  value={row.time} onChange={event => update(rows.with(index, { ...row, time: event.target.value }))} />
              ) : <span className="text-primary">{index + 1}.</span>}
              <Input ref={index === rows.length - 1 ? lastInput : undefined}
                className="scroll-mb-[calc(6rem+env(safe-area-inset-bottom))]" aria-label={`Пункт ${index + 1}`} placeholder="Что сделать?" value={row.body}
                onChange={event => update(rows.with(index, { ...row, body: event.target.value }))} />
              <button type="button" aria-label={`Удалить пункт ${index + 1}`} className="p-2 text-muted-foreground"
                onClick={() => update(rows.length === 1 ? parse("", format) : rows.filter((_, i) => i !== index))}><Minus className="size-4" /></button>
            </div>
          ))}
          <button ref={addButton} type="button" className="sticky bottom-0 z-10 flex min-h-11 items-center justify-center gap-2 rounded-full bg-secondary text-primary shadow-[0_0_0_6px_var(--card)]" onClick={appendRow}>
            <Plus className="size-4" />Добавить пункт
          </button>
        </>
      )}
      {text.length > 100000 && <p role="alert">Максимум 100 000 символов</p>}
    </div>
  );
}
