"use client";

import { Suspense } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { dateKey, shiftDay } from "@/components/calendar";
import { DailyHabits } from "@/components/daily-habits";
import { useHabits, useSelectedDay } from "@/components/habit-ui";
import { DayPlan } from "@/components/overview";
import { StorageStatus, useLocalData } from "@/hooks/use-local-data";
import type { Snapshot } from "@/lib/local-data";
import { cn } from "@/lib/utils";

export default function CalendarPage() {
  return <Suspense fallback={<StorageStatus loaded={false} />}><Schedule /></Suspense>;
}

function Schedule() {
  const { snapshot, loaded, error, commit } = useLocalData();
  const { today, date, select } = useSelectedDay();
  const habits = useHabits();
  if (!snapshot) return <StorageStatus loaded={loaded} />;

  const current = new Date(date + "T12:00:00");
  const first = shiftDay(current, 1 - current.getDate());
  const count = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  const days = new Map<string, string[]>();
  const month = date.slice(0, 7);
  for (const section of ["plans", "tasks", "goals"] as const) {
    for (const item of snapshot[section]) {
      if (!item.date?.startsWith(month)) continue;
      const titles = days.get(item.date);
      if (titles) titles.push(item.title);
      else days.set(item.date, [item.title]);
    }
  }

  function toggle(section: "tasks" | "goals", id: string) {
    commit((current: Snapshot) => ({
      ...current,
      [section]: current[section].map(item => item.id === id
        ? { ...item, completed: !item.completed, updatedAt: new Date().toISOString() }
        : item),
    }));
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
              const titles = days.get(key);
              return (
                <button key={key} aria-label={key} aria-pressed={key === date}
                  title={titles?.join(", ")}
                  aria-current={key === today ? "date" : undefined}
                  style={index === 0 ? { gridColumnStart: (first.getDay() + 6) % 7 + 1 } : undefined}
                  onClick={() => select(key)}
                  className={cn("relative mx-auto h-11 w-full max-w-14 rounded-2xl tabular-nums sm:h-14",
                    key === today && "ring-1 ring-primary ring-inset",
                    key === date ? "bg-primary font-semibold text-primary-foreground" : "hover:bg-white/10")}>
                  {index + 1}
                  {titles && (
                    <span className="absolute inset-x-0 bottom-1 flex justify-center gap-0.5 sm:bottom-2">
                      {titles.slice(0, 3).map((_, i) => (
                        <span key={i} className={cn("size-1 rounded-full", key === date ? "bg-current" : "bg-[#ffdaa3]")} />
                      ))}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          <p className="mt-3 flex items-center gap-2 border-t px-2 pt-3 text-sm text-muted-foreground">
            <span className="size-2 rounded-full bg-[#ffdaa3]" />Дней с делами за месяц — {days.size}
          </p>
        </section>
        <div className="min-w-0 space-y-4">
          <h2 aria-live="polite" className="text-xl font-semibold first-letter:uppercase">
            {current.toLocaleDateString("ru-RU", { weekday: "long", day: "numeric", month: "long" })}
          </h2>
          <DayPlan date={date} plans={snapshot.plans.filter(plan => plan.date === date)} />
          {(["tasks", "goals"] as const).map(section => {
            const items = snapshot[section].filter(item => item.date === date);
            if (!items.length) return null;
            return (
              <section key={section} className="rounded-3xl bg-card px-4 py-3">
                <h3 className="mb-1 flex justify-between font-semibold">
                  {section === "tasks" ? "Задачи" : "Цели"}
                  <span className="font-normal text-muted-foreground">{items.filter(item => item.completed).length} из {items.length}</span>
                </h3>
                <ul className="divide-y divide-border/60">
                  {items.map(item => (
                    <li key={item.id}>
                      <label className="flex min-h-12 cursor-pointer items-center gap-3 py-2">
                        <input type="checkbox" className="size-5 shrink-0 accent-primary" checked={item.completed}
                          onChange={() => toggle(section, item.id)} aria-label={item.title} />
                        <span className="min-w-0 [overflow-wrap:anywhere]">
                          <span className={cn(item.completed && "text-muted-foreground line-through")}>{item.title}</span>
                          {"text" in item && item.text !== item.title && (
                            <span className="block text-sm whitespace-pre-wrap text-muted-foreground">{item.text}</span>
                          )}
                        </span>
                      </label>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
          {!!habits.records?.length && <DailyHabits date={date} today={today} habits={habits} />}
        </div>
      </div>
    </section>
  );
}
