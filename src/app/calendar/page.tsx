"use client";

import { Suspense } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { dateKey, shiftDay } from "@/components/calendar";
import { DailyHabits } from "@/components/daily-habits";
import { useHabits, useSelectedDay } from "@/components/habit-ui";
import { DayPlan } from "@/components/overview";
import { StorageStatus, useLocalData } from "@/hooks/use-local-data";
import type { Plan } from "@/lib/local-data";
import { cn } from "@/lib/utils";

export default function CalendarPage() {
  return <Suspense fallback={<StorageStatus loaded={false} />}><Schedule /></Suspense>;
}

function Schedule() {
  const { snapshot, loaded, error } = useLocalData();
  const { today, date, select } = useSelectedDay();
  const habits = useHabits();
  if (!snapshot) return <StorageStatus loaded={loaded} />;

  const current = new Date(date + "T12:00:00");
  const first = shiftDay(current, 1 - current.getDate());
  const count = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  const days = new Map<string, Plan[]>();
  for (const plan of snapshot.plans) {
    if (!plan.date.startsWith(date.slice(0, 7))) continue;
    const group = days.get(plan.date);
    if (group) group.push(plan);
    else days.set(plan.date, [plan]);
  }

  function changeMonth(step: number) {
    const next = new Date(first);
    next.setMonth(next.getMonth() + step);
    const last = new Date(next.getFullYear(), next.getMonth() + 1, 0);
    next.setDate(Math.min(current.getDate(), last.getDate()));
    select(dateKey(next));
  }

  return (
    <section className="space-y-5">
      <header className="flex items-center justify-between">
        <h1 className="text-3xl font-semibold tracking-tight">Календарь</h1>
        <button onClick={() => select(today)} className="min-h-11 rounded-full bg-primary/10 px-4 font-medium text-primary hover:bg-primary/20">Сегодня</button>
      </header>
      {error && <p role="alert">{error}</p>}
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <section className="rounded-[28px] bg-card p-3 sm:p-5">
          <div className="flex items-center pl-2">
            <h2 className="mr-auto text-xl font-semibold first-letter:uppercase">
              {first.toLocaleDateString("ru-RU", { month: "long", year: "numeric" })}
            </h2>
            {[-1, 1].map(step => (
              <button key={step} onClick={() => changeMonth(step)} aria-label={step < 0 ? "Предыдущий месяц" : "Следующий месяц"}
                className="grid size-11 place-items-center rounded-full text-primary hover:bg-white/10">
                {step < 0 ? <ChevronLeft /> : <ChevronRight />}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-y-1 text-center">
            {["Пн","Вт","Ср","Чт","Пт","Сб","Вс"].map(label => (
              <span key={label} className="py-2 text-xs text-muted-foreground uppercase">{label}</span>
            ))}
            {Array.from({ length: count }, (_, index) => {
              const key = dateKey(shiftDay(first, index));
              const plans = days.get(key);
              return (
                <button key={key} aria-label={key} aria-pressed={key === date}
                  title={plans?.map(plan => plan.title).join(", ")}
                  aria-current={key === today ? "date" : undefined}
                  style={index === 0 ? { gridColumnStart: (first.getDay() + 6) % 7 + 1 } : undefined}
                  onClick={() => select(key)}
                  className={cn("relative mx-auto h-11 w-full max-w-14 rounded-2xl tabular-nums sm:h-14",
                    key === today && "ring-1 ring-primary ring-inset",
                    key === date ? "bg-primary font-semibold text-primary-foreground" : "hover:bg-white/10")}>
                  {index + 1}
                  {plans && (
                    <span className="absolute inset-x-0 bottom-1 flex justify-center gap-0.5 sm:bottom-2">
                      {plans.slice(0, 3).map(plan => (
                        <span key={plan.id} className={cn("size-1 rounded-full", key === date ? "bg-current" : "bg-[#ffdaa3]")} />
                      ))}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          <p className="mt-3 flex items-center gap-2 border-t px-2 pt-3 text-sm text-muted-foreground">
            <span className="size-2 rounded-full bg-[#ffdaa3]" />Дней с планами за месяц — {days.size}
          </p>
        </section>
        <div className="min-w-0 space-y-4">
          <h2 aria-live="polite" className="text-xl font-semibold first-letter:uppercase">
            {current.toLocaleDateString("ru-RU", { weekday: "long", day: "numeric", month: "long" })}
          </h2>
          <DayPlan date={date} plans={days.get(date) ?? []} />
          {!!habits.records?.length && <DailyHabits date={date} today={today} habits={habits} />}
        </div>
      </div>
    </section>
  );
}
