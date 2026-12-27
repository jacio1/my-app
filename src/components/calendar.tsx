import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export function dateKey(day: Date) {
  return day.toLocaleDateString("sv-SE");
}

export function shiftDay(day: Date, delta: number) {
  const result = new Date(day);
  result.setDate(day.getDate() + delta);
  return result;
}

export function Calendar({ value, onChange, optional = false }: {
  value: string;
  onChange: (value: string) => void;
  optional?: boolean;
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
  return (
    <div>
      <button type="button" aria-expanded={open} aria-label={optional ? "Дата плана" : "Выбрать дату"}
        className={optional ? "flex w-full items-center justify-between rounded-2xl bg-white/5 px-4 py-3" : "flex items-center gap-1 text-left text-2xl font-semibold tracking-tight sm:text-3xl"}
        onClick={() => { setMonth(selected); setOpen(!open); }}>
        {optional && <span>Дата плана</span>}
        <span className="flex items-center gap-1">
          <span className="first-letter:uppercase">{value ? selected.toLocaleDateString("ru-RU", { day: "numeric", month: "long", year: "numeric" }) : "Без даты"}</span>
          <ChevronRight className={open ? "size-5 rotate-90 text-primary" : "size-5 text-primary"} />
        </span>
      </button>
      {open && (
        <div className="mt-3 max-w-md rounded-3xl bg-popover p-3 shadow-xl">
          <div className="flex items-center pl-2">
            <strong className="mr-auto text-base first-letter:uppercase">{month.toLocaleDateString("ru-RU", { month: "long", year: "numeric" })}</strong>
            {[-1, 1].map(step => (
              <button key={step} type="button" aria-label={step < 0 ? "Предыдущий месяц" : "Следующий месяц"}
                className="grid size-10 place-items-center text-primary"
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
            <button type="button" className="p-2" onClick={() => select(dateKey(today))}>Сегодня</button>
            <button type="button" className="p-2" onClick={() => select(dateKey(shiftDay(today, 1)))}>Завтра</button>
            {optional && <button type="button" className="p-2" onClick={() => select("")}>Без даты</button>}
          </div>
        </div>
      )}
    </div>
  );
}
