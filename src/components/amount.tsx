import { useState } from "react";
import { Calculator } from "lucide-react";
import { Input } from "@/components/ui/input";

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
  const [open, setOpen] = useState(false);
  const result = calculate(value);
  function press(key: string) {
    if (key === "С") change("");
    else if (key === "⌫") change(value.slice(0, -1));
    else if (key === "=") {
      if (result !== null) change(String(result / 100).replace(".", ","));
    } else if (value.length < 100) change(value + key);
  }
  return (
    <div className="grid gap-2">
      <div className="flex items-center gap-2">
        <Input aria-label="Сумма" required inputMode="decimal" maxLength={100} placeholder="Сумма, ₽" value={value}
          onChange={event => change(event.target.value.replace(/\s/g, ""))} />
        <button type="button" aria-label="Калькулятор" aria-expanded={open} className="rounded-2xl bg-primary/15 p-3 text-primary" onClick={() => setOpen(!open)}><Calculator className="size-5" /></button>
      </div>
      {value && <output className="text-right text-primary">{result === null ? "Проверьте выражение" : (result / 100).toLocaleString("ru-RU") + " ₽"}</output>}
      {open && <div className="grid grid-cols-4 gap-1">
        {["7","8","9","÷","4","5","6","×","1","2","3","-","0",",","⌫","+","С","="].map(key => (
          <button key={key} type="button" onClick={() => press(key)}
            className={key === "=" ? "col-span-3 rounded-xl bg-primary text-primary-foreground" : "min-h-11 rounded-xl bg-white/10 text-lg hover:bg-white/20"}>{key}</button>
        ))}
      </div>}
    </div>
  );
}
