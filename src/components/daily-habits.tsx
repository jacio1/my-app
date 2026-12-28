"use client";

import Link from "next/link";
import { BookOpen, Check, ChevronRight, Droplet, Plus, Sprout } from "lucide-react";
import { HabitEditor, HabitIdentity, habitSymbol, type useHabits } from "@/components/habit-ui";

export function DailyHabits({ date, today, habits }: {
  date: string; today: string; habits: ReturnType<typeof useHabits>;
}) {
  const { records, error, failure, toggle, create } = habits;
  if (error) return <p role="alert">Не удалось прочитать привычки на устройстве.</p>;
  if (!records) return null;

  const future = date > today;
  const done = records.filter(record => record.days.includes(date)).length;
  return (
    <section aria-label="Привычки" className="min-w-0">
      <div className="flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-xl font-semibold tracking-tight">
          Привычки
          {records.length > 0 && (
            <span aria-live="polite" className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary tabular-nums">
              {done} из {records.length}
            </span>
          )}
        </h2>
        <Link href={date === today ? "/habits" : "/habits?date=" + date} aria-label="Все привычки" className="flex min-h-11 items-center gap-0.5 text-sm font-medium text-primary">
          Все <ChevronRight className="size-4" aria-hidden />
        </Link>
      </div>
      {records.length === 0 ? (
        <button type="button" onClick={create} className="mt-1 flex min-h-24 w-full items-center gap-4 rounded-3xl bg-card px-4 py-4 text-left hover:bg-accent">
          <span aria-hidden className="relative flex w-20 shrink-0 items-center justify-center">
            <Droplet className="absolute left-0 size-10 -rotate-12 rounded-2xl bg-[#aad7ff] p-2 text-primary-foreground" />
            <Sprout className="absolute right-0 size-10 rotate-12 rounded-2xl bg-[#b2e8cc] p-2 text-primary-foreground" />
            <BookOpen className="relative size-11 -translate-y-1 rounded-2xl bg-[#d1baff] p-2.5 text-primary-foreground shadow-lg" />
          </span>
          <span className="flex-1 font-semibold tracking-tight">Добавить привычку</span>
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground"><Plus className="size-5" /></span>
        </button>
      ) : (
        <ul className="mt-1 divide-y rounded-3xl bg-card px-4">
          {records.map(habit => {
            const checked = habit.days.includes(date);
            return (
              <li key={habit.id}>
                <button type="button" disabled={future} aria-pressed={checked} aria-label={habit.title + ", " + date}
                  onClick={() => toggle(habit.id, date)}
                  className="group flex min-h-[72px] w-full items-center gap-3 rounded-xl py-3 text-left">
                  <HabitIdentity habit={habit} />
                  <span className="grid size-7 shrink-0 place-items-center rounded-full border-2 border-muted-foreground/50 text-primary-foreground group-enabled:group-hover:border-primary group-disabled:opacity-40 motion-safe:transition-transform group-active:scale-90"
                    style={checked ? { backgroundColor: habitSymbol(habit).color, borderColor: "transparent" } : undefined}>
                    {checked && <Check aria-hidden className="size-4" strokeWidth={3} />}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
      {future && records.length > 0 && <p className="mt-2 text-sm text-muted-foreground">Отметки откроются в выбранный день.</p>}
      {failure && <p role="alert">{failure}</p>}
      <HabitEditor habits={habits} />
    </section>
  );
}
