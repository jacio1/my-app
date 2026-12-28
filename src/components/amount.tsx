import { useId, useRef, useState } from "react";
import { Calculator, Delete } from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export function calculate(expression: string) {
  const clean = expression.replaceAll(",", ".").replaceAll("×", "*").replaceAll("÷", "/");
  if (!/^\d{1,10}(?:\.\d{1,2})?(?:[+*/-]\d{1,10}(?:\.\d{1,2})?)*$/.test(clean)) return null;
  const parts = clean.split(/([+*/-])/);
  let total = 0;
  let term = Math.round(Number(parts[0]) * 100);
  for (let i = 1; i < parts.length; i += 2) {
    const value = Number(parts[i + 1]);
    const op = parts[i];
    if (op === "*" || op === "/") {
      term = op === "*" ? term * value : term / value;
    } else {
      total += term;
      term = Math.round(value * 100) * (op === "-" ? -1 : 1);
    }
    if (!Number.isFinite(term) || Math.abs(term) > 1e14) return null;
  }
  const cents = Math.round(total + term);
  return cents >= 0 && cents < 1e12 ? cents : null;
}

export function Amount({ value, change }: { value: string; change: (value: string) => void }) {
  const inputId = useId();
  const keyboardId = useId();
  const calculator = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const result = calculate(value);
  const hasOperator = /[+*/×÷-]/.test(value);
  const incomplete = /[+*/×÷.,-]$/.test(value);

  function press(key: string) {
    if (key === "С") return change("");
    if (key === "⌫") return change(value.slice(0, -1));
    if (key === "=") {
      if (result !== null) {
        change(String(result / 100).replace(".", ","));
        calculator.current?.focus();
        setOpen(false);
      }
      return;
    }

    const operand = value.split(/[+*/×÷-]/).at(-1) ?? "";
    let next = value;
    if (key === ",") {
      if (/[.,]/.test(operand)) return;
      next += operand ? "," : "0,";
    } else if (/\d/.test(key)) {
      if (/[.,]\d{2}$/.test(operand)) return;
      next += key;
    } else {
      if (!value) return;
      next = (incomplete ? value.slice(0, -1) : value) + key;
    }
    if (next.length <= 100) change(next);
  }

  return (
    <div className="grid min-w-0 gap-2">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <label htmlFor={inputId} className="font-medium">Сумма</label>
        {hasOperator && result !== null && (
          <output className="font-medium text-primary tabular-nums">= {(result / 100).toLocaleString("ru-RU")} ₽</output>
        )}
      </div>
      <div className="flex min-w-0 items-center gap-2">
        <div className="relative min-w-0 flex-1">
          <Input id={inputId} required inputMode={open ? "none" : "decimal"} maxLength={100} placeholder="0,00"
            className="h-14 pr-10 text-2xl font-semibold tabular-nums md:text-2xl"
            value={value} onChange={event => change(event.target.value.replace(/\s/g, ""))} />
          <span aria-hidden="true" className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-xl text-muted-foreground">₽</span>
        </div>
        <button ref={calculator} type="button" aria-label="Калькулятор" aria-expanded={open} aria-controls={keyboardId}
          className="grid size-14 shrink-0 place-items-center rounded-2xl bg-primary/15 text-primary transition-colors hover:bg-primary/25 aria-expanded:bg-primary aria-expanded:text-primary-foreground"
          onClick={() => setOpen(!open)}>
          <Calculator className="size-6" />
        </button>
      </div>
      {value && !incomplete && result === null && <p className="text-sm text-destructive">Проверьте выражение</p>}
      <div id={keyboardId} hidden={!open} className="grid grid-cols-4 gap-1.5 rounded-3xl bg-background/70 p-2">
        {["7", "8", "9", "÷", "4", "5", "6", "×", "1", "2", "3", "-", "0", ",", "⌫", "+", "С", "="].map(key => (
          <button key={key} type="button" onClick={() => press(key)} disabled={key === "=" && result === null}
            className={cn(
              "grid min-h-11 touch-manipulation place-items-center rounded-2xl bg-secondary text-lg font-medium tabular-nums transition hover:brightness-125 disabled:opacity-40 motion-safe:active:scale-95",
              /[+×÷-]/.test(key) && "bg-primary/15 text-primary",
              key === "С" && "text-[#ffc9a9]",
              key === "=" && "col-span-3 bg-primary text-primary-foreground",
            )}>
            {key === "⌫" ? <><Delete className="size-5" /><span className="sr-only">Стереть цифру</span></> : key}
          </button>
        ))}
      </div>
    </div>
  );
}
