"use client";

import { Suspense, useState } from "react";
import { Check, ChevronLeft, ChevronRight, Pencil, Sprout, Trash2 } from "lucide-react";
import { Calendar, dateKey, shiftDay } from "@/components/calendar";
import { HabitEditor, HabitIdentity, habitSymbol, useHabits, useSelectedDay } from "@/components/habit-ui";
import { Button } from "@/components/ui/button";
import { DeleteDialog, PageHeader } from "@/components/workspace-ui";
import type { Habit } from "@/components/habit-ui";

export default function Habits() {
  return <Suspense><HabitTracker /></Suspense>;
}

function HabitTracker() {
  const habits = useHabits();
  const { records, error, failure, create, setDraft, toggle, commit } = habits;
  const [deleting, setDeleting] = useState<Habit | null>(null);
  const { date, today, select } = useSelectedDay();
  const current = new Date(date + "T12:00:00");
  const monday = shiftDay(current, -(current.getDay() + 6) % 7);
  if (error) return <p role="alert">Не удалось прочитать привычки на устройстве.</p>;
  if (!records) return null;

  const week = Array.from({ length: 7 }, (_, index) => {
    const day = shiftDay(monday, index);
    const key = dateKey(day);
    return {
      key,
      number: day.getDate(),
      label: day.toLocaleDateString("ru-RU", { weekday: "short" }),
      count: records.filter(habit => habit.days.includes(key)).length,
    };
  });
  const done = week[(current.getDay() + 6) % 7].count;

  return (
    <section className="space-y-5">
      <PageHeader title="Привычки" description="Ежедневные отметки на этом устройстве." action="Новая привычка" onCreate={create} />
      {failure && <p role="alert">{failure}</p>}
      {records.length === 0 ? (
        <div className="flex flex-col items-center gap-5 rounded-3xl bg-card px-5 py-10 text-center">
          <span className="grid size-16 -rotate-6 place-items-center rounded-3xl bg-[#b2e8cc] text-primary-foreground">
            <Sprout className="size-8" />
          </span>
          <p className="max-w-72 text-muted-foreground">Начните с одного дела, которое хотите повторять каждый день.</p>
          <Button onClick={create}>Добавить привычку</Button>
        </div>
      ) : (
        <div className="grid items-start gap-5 lg:grid-cols-2 xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
          <section aria-label="Прогресс за неделю" className="grid min-w-0 gap-4 rounded-3xl bg-card p-4 sm:p-5">
            <div className="relative min-h-11">
              <div className="[&>div>button]:max-w-[calc(100%-5.5rem)] [&>div>button]:text-lg">
                <Calendar value={date} onChange={select} />
              </div>
              <div className="absolute top-0 right-0 flex">
                <Button size="icon" variant="ghost" aria-label="Предыдущая неделя" onClick={() => select(dateKey(shiftDay(current, -7)))}>
                  <ChevronLeft className="size-5" />
                </Button>
                <Button size="icon" variant="ghost" aria-label="Следующая неделя" onClick={() => select(dateKey(shiftDay(current, 7)))}>
                  <ChevronRight className="size-5" />
                </Button>
              </div>
            </div>
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm text-muted-foreground" aria-live="polite">Выполнено {done} из {records.length}</p>
              <strong className="text-2xl tracking-tight text-primary tabular-nums">{Math.round(done / records.length * 100)}%</strong>
            </div>
            <div className="grid grid-cols-7 gap-1">
              {week.map(({ key, number, label, count }) => (
                <button key={key} type="button" onClick={() => select(key)} aria-pressed={key === date}
                  aria-label={key + ", выполнено " + count + " из " + records.length}
                  className="group grid justify-items-center gap-2 rounded-full">
                  <span className="relative block h-24 w-full max-w-9 overflow-hidden rounded-full bg-white/5 bg-[repeating-linear-gradient(130deg,transparent_0_4px,#ffffff0c_4px_6px)] group-aria-pressed:ring-1 group-aria-pressed:ring-primary">
                    <span className="absolute inset-x-0 bottom-0 rounded-full bg-primary/50 motion-safe:transition-[height] group-aria-pressed:bg-primary"
                      style={{ height: count / records.length * 100 + "%" }} />
                  </span>
                  <span className="text-xs text-muted-foreground capitalize">{label}</span>
                  <span className="grid size-8 place-items-center rounded-full text-sm font-medium group-aria-pressed:bg-primary group-aria-pressed:text-primary-foreground">{number}</span>
                </button>
              ))}
            </div>
            {date !== today && <Button variant="secondary" onClick={() => select(today)}>К сегодняшнему дню</Button>}
          </section>
          <div className="grid min-w-0 gap-3">
            {records.map(habit => {
              const { color } = habitSymbol(habit);
              return (
                <article key={habit.id} className="rounded-3xl bg-card p-4 sm:p-5" aria-label={habit.title}>
                  <div className="mb-4 flex items-center gap-1">
                    <h2 className="flex min-w-0 flex-1 items-center gap-3">
                      <HabitIdentity habit={habit} />
                    </h2>
                    <Button variant="ghost" size="icon" aria-label="Изменить привычку" onClick={() => setDraft(habit)}>
                      <Pencil className="size-[17px] text-muted-foreground" />
                    </Button>
                    <Button variant="ghost" size="icon" aria-label="Удалить привычку" onClick={() => setDeleting(habit)}>
                      <Trash2 className="size-[17px] text-muted-foreground" />
                    </Button>
                  </div>
                  <div className="grid grid-cols-7 gap-1">
                    {week.map(({ key, number, label }) => {
                      const checked = habit.days.includes(key);
                      return (
                        <button key={key} disabled={key > today} aria-pressed={checked}
                          aria-label={habit.title + ", " + key} aria-current={today === key ? "date" : undefined}
                          className="grid justify-items-center gap-1 rounded-full text-xs text-muted-foreground capitalize disabled:opacity-45"
                          onClick={() => { select(key); toggle(habit.id, key); }}>
                          {label}
                          <span className="grid aspect-square w-full max-w-10 place-items-center rounded-full bg-white/5 text-sm font-medium text-foreground motion-safe:transition-transform active:scale-90"
                            style={{
                              backgroundColor: checked ? color : undefined,
                              color: checked ? "var(--primary-foreground)" : undefined,
                              outline: date === key ? "1px solid " + color : undefined,
                              outlineOffset: 1,
                            }}>
                            {checked ? <Check aria-hidden className="size-4" strokeWidth={3} /> : number}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}
      <HabitEditor habits={habits} />
      <DeleteDialog title={deleting?.title ?? null} error={failure} onClose={() => setDeleting(null)} onDelete={() => {
        if (commit(items => items.filter(item => item.id !== deleting?.id))) setDeleting(null);
      }} />
    </section>
  );
}
