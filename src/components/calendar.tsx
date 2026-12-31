import { useState } from "react";
import { ChevronLeft, ChevronRight, ChevronDown } from "lucide-react";

export function dateKey(day: Date) {
  return day.toLocaleDateString("sv-SE");
}

export function shiftDay(day: Date, delta: number) {
  const result = new Date(day);
  result.setDate(day.getDate() + delta);
  return result;
}

export function Calendar({ value, onChange, optional = false, label = "Дата плана", compact = false }: {
  value: string;
  onChange: (value: string) => void;
  optional?: boolean;
  label?: string;
  compact?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const today = new Date();
  const selected = value ? new Date(value + "T12:00:00") : today;
  const [month, setMonth] = useState(selected);
  const first = new Date(month.getFullYear(), month.getMonth(), 1);
  const count = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  function select(date: string) {
    onChange(date);
    setOpen(false);
  }
  const style = optional
    ? "flex min-h-12 w-full items-center justify-between gap-2 rounded-2xl bg-white/6 px-4 py-2 text-sm font-medium"
    : compact
      ? "flex min-h-9 items-center text-[15px] text-muted-foreground hover:text-primary"
      : "flex min-h-11 items-center gap-1 text-left text-base font-semibold tracking-tight";

  return (
    <div className={compact && !open ? "flex min-w-0 items-center justify-between gap-1" : "min-w-0"}>
      <button type="button" aria-expanded={open} aria-label={optional ? label : "Выбрать дату"}
        className={compact ? style + " min-w-0 flex-1 text-left" : style}
        onClick={() => { setMonth(selected); setOpen(!open); }}>
        {optional && <span>{label}</span>}
        <span className="flex items-center gap-1">
          <span className="first-letter:uppercase">{value ? selected.toLocaleDateString("ru-RU", compact ? { weekday: "long", day: "numeric", month: "long" } : { day: "numeric", month: "long", year: "numeric" }) : "Без даты"}</span>
          <ChevronDown className={open ? "size-4 shrink-0 rotate-180 text-primary" : "size-4 shrink-0 text-primary"} />
        </span>
      </button>
      {compact && !open && value !== dateKey(today) && (
        <button type="button" className="min-h-9 rounded-full bg-primary/10 px-3 text-sm text-primary" onClick={() => select(dateKey(today))}>Сегодня</button>
      )}
      {open && (
        <div className="mt-2 mb-3 w-full max-w-md rounded-3xl bg-popover p-3 shadow-lg">
          <div className="flex items-center pl-2">
            <strong className="mr-auto text-base first-letter:uppercase">{month.toLocaleDateString("ru-RU", { month: "long", year: "numeric" })}</strong>
            {[-1, 1].map(step => (
              <button key={step} type="button" aria-label={step < 0 ? "Предыдущий месяц" : "Следующий месяц"}
                className="grid size-11 place-items-center rounded-full text-primary hover:bg-white/5"
                onClick={() => setMonth(new Date(first.getFullYear(), first.getMonth() + step, 1))}>
                {step < 0 ? <ChevronLeft /> : <ChevronRight />}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-7 justify-items-center gap-y-1">
            {["Пн","Вт","Ср","Чт","Пт","Сб","Вс"].map(label => <span key={label} className="py-2 text-xs text-muted-foreground uppercase">{label}</span>)}
            {Array.from({ length: count }, (_, index) => {
              const key = dateKey(shiftDay(first, index));
              return (
                <button key={key} type="button" aria-label={key} aria-pressed={key === value}
                  aria-current={key === dateKey(today) ? "date" : undefined}
                  style={index === 0 ? { gridColumnStart: (first.getDay() + 6) % 7 + 1 } : undefined}
                  className="aspect-square w-full max-w-11 rounded-full text-base hover:bg-white/10 aria-[current=date]:bg-primary/15 aria-[current=date]:text-primary aria-pressed:bg-white! aria-pressed:text-background!"
                  onClick={() => select(key)}>{index + 1}</button>
              );
            })}
          </div>
          <div className="mt-2 flex justify-between text-sm text-primary">
            <button type="button" className="min-h-11 rounded-xl px-2 font-medium hover:bg-white/5" onClick={() => select(dateKey(today))}>Сегодня</button>
            <button type="button" className="min-h-11 rounded-xl px-2 font-medium hover:bg-white/5" onClick={() => select(dateKey(shiftDay(today, 1)))}>Завтра</button>
            {optional && <button type="button" className="min-h-11 rounded-xl px-2 font-medium hover:bg-white/5" onClick={() => select("")}>Без даты</button>}
          </div>
        </div>
      )}
    </div>
  );
}
