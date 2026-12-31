import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, BookOpen, Check, ChevronRight, ListChecks, NotebookPen, Plus, Target } from "lucide-react";
import { Calendar, dateKey, shiftDay } from "./calendar";
import { DailyHabits } from "./daily-habits";
import { useHabits, useSelectedDay } from "./habit-ui";
import { PlanChecklist } from "./plan-checklist";
import { ProfileShortcut } from "./sync-status";
import { useCloud } from "./cloud-provider";
import { planItems } from "@/lib/plan-items";
import type { Plan, Snapshot, Task } from "@/lib/local-data";
import { cn } from "@/lib/utils";

const weekday = new Intl.DateTimeFormat("ru-RU", { weekday: "short" });
const shortDate = new Intl.DateTimeFormat("ru-RU", { day: "numeric", month: "long" });

function greeting() {
  const hour = new Date().getHours();
  if (hour < 5) return "Доброй ночи";
  if (hour < 12) return "Доброе утро";
  if (hour < 18) return "Добрый день";
  return "Добрый вечер";
}

export function DayPlan({ plans, date }: { plans: Plan[]; date: string }) {
  const steps = plans.flatMap(plan => planItems(plan.text));
  const finished = steps.filter(step => step.completed).length;
  const progress = steps.length ? Math.round(finished * 100 / steps.length) : 0;
  const label = shortDate.format(new Date(date + "T12:00:00"));

  return (
    <section className="min-w-0 space-y-3" aria-label="План на день">
      <div className="relative isolate flex min-h-36 items-center overflow-hidden rounded-[28px] bg-[#b6d4ff] px-5 py-4 text-primary-foreground">
        <Image src="/diary-penguin.webp" width={456} height={456} alt="" unoptimized loading="eager"
          className="pointer-events-none absolute right-3 bottom-1 -z-10 w-[37%] max-w-[136px] -rotate-3 sm:right-6" />
        <div className="w-3/5">
          <h2 className="text-[22px] leading-tight font-semibold tracking-tight">План на день</h2>
          {steps.length > 0 ? (
            <div className="mt-2">
              <p className="text-sm tabular-nums">Выполнено {finished} из {steps.length} · {progress}%</p>
              <div role="progressbar" aria-label="Выполнение плана" aria-valuenow={progress} className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/60">
                <div className="h-full rounded-full bg-primary-foreground motion-safe:transition-[width]" style={{ width: progress + "%" }} />
              </div>
            </div>
          ) : <p className="mt-1 text-sm">{label}</p>}
          <Link href={`/plans?new=1&date=${date}`} aria-label={`Составить план на ${label}`}
            className="mt-3 inline-flex min-h-10 items-center gap-1.5 rounded-full bg-primary-foreground px-3 text-sm font-medium text-white transition-transform active:scale-95">
            <Plus className="size-4 shrink-0" />{plans.length ? "Ещё план" : "Составить план"}
          </Link>
        </div>
      </div>
      {plans.map(plan => (
        <article key={plan.id} className="space-y-1 rounded-3xl bg-card px-4 py-3 sm:px-5">
          <Link href="/plans" className="flex min-h-10 items-center justify-between gap-2 font-semibold [overflow-wrap:anywhere]">
            {plan.title}<ChevronRight className="size-4 shrink-0 text-muted-foreground" />
          </Link>
          <PlanChecklist plan={plan} />
        </article>
      ))}
    </section>
  );
}

function TaskSummary({ tasks }: { tasks: Task[] }) {
  const active = tasks.filter(task => !task.completed);
  const completed = tasks.length - active.length;
  const percent = tasks.length ? Math.round(completed / tasks.length * 100) : 0;
  return (
    <section aria-label="Задачи">
      <Link href="/tasks" className="flex min-h-11 items-center justify-between gap-2">
        <h2 className="text-xl font-semibold tracking-tight">Мои задачи</h2>
        <span className="flex items-center text-sm font-medium text-primary">Все <ChevronRight className="size-4" /></span>
      </Link>
      <div className="mt-1 divide-y rounded-3xl bg-card px-4">
        <Link href="/tasks" className="flex items-center gap-3 py-4">
          {tasks.length ? (
            <span className="grid size-16 shrink-0 place-items-center rounded-full" style={{ background: `conic-gradient(#a2e8cc ${percent}%, #ffffff12 0)` }}>
              <span className="grid size-[54px] place-items-center rounded-full bg-card text-sm font-semibold tabular-nums">{percent}%</span>
            </span>
          ) : <ListChecks className="size-11 shrink-0 rounded-2xl bg-[#a2e8cc] p-2.5 text-primary-foreground" />}
          <div className="flex-1">
            <p className="font-semibold">{tasks.length ? `Выполнено ${completed} из ${tasks.length}` : "Список пока пуст"}</p>
            <p className="mt-0.5 text-sm text-muted-foreground">{tasks.length ? (active.length ? `В работе · ${active.length}` : "Всё готово") : "Перейти к задачам"}</p>
          </div>
          <ArrowUpRight className="size-5 text-muted-foreground" />
        </Link>
        {active.slice(0, 5).map(task => (
          <Link key={task.id} href="/tasks" className="flex min-h-13 items-center gap-3 py-2 hover:text-primary">
            <span className="size-2 shrink-0 rounded-full bg-[#a2e8cc]" />
            <span className="flex-1 truncate text-[15px]">{task.title}</span>
            {task.subtasks?.length ? <span className="text-xs text-muted-foreground">{task.subtasks.filter(step => step.completed).length} / {task.subtasks.length}</span> : null}
            <ChevronRight className="size-4 text-muted-foreground" />
          </Link>
        ))}
      </div>
    </section>
  );
}

type DayActivity = { day: Date; key: string; habits: number; plans: number; tasks: number };
const series = [
  { key: "habits", label: "Привычки", caption: "Отмечено привычек", color: "#b2e8cc" },
  { key: "plans", label: "Планы", caption: "Планов на эти дни", color: "#aecfff" },
  { key: "tasks", label: "Задачи", caption: "Создано задач", color: "#d1baff" },
] as const;

function WeeklyActivity({ week, date, select }: { week: DayActivity[]; date: string; select: (key: string) => void }) {
  const [metric, setMetric] = useState<(typeof series)[number]>(series[0]);
  const counts = week.map(item => item[metric.key]);
  const peak = Math.max(1, ...counts);
  const sum = counts.reduce((total, count) => total + count, 0);
  return (
    <section className="min-w-0">
      <h2 className="mb-1 flex min-h-11 items-center text-xl font-semibold tracking-tight">Неделя в цифрах</h2>
      <div className="space-y-4 rounded-3xl bg-card p-4">
        <div role="group" aria-label="Показатели недели" className="flex gap-0.5 rounded-full bg-background/60 p-1">
          {series.map(item => (
            <button key={item.key} aria-pressed={metric.key === item.key} onClick={() => setMetric(item)}
              style={{ backgroundColor: metric.key === item.key ? item.color : undefined }}
              className="min-h-10 flex-1 rounded-full text-[13px] font-medium text-muted-foreground transition-colors hover:text-foreground aria-pressed:text-primary-foreground">
              {item.label}
            </button>
          ))}
        </div>
        <div className="flex items-center justify-between gap-2">
          <p className="text-sm text-muted-foreground">{metric.caption}</p>
          <strong className="text-xl font-semibold tabular-nums">{sum}</strong>
        </div>
        <div className="grid grid-cols-7 gap-1">
          {week.map(({ key, day }, index) => (
            <button key={key} onClick={() => select(key)} aria-pressed={date === key}
              aria-label={`${shortDate.format(day)}, ${metric.label} — ${counts[index]}`}
              className="group grid justify-items-center gap-2 rounded-xl">
              <span className="relative flex h-24 w-full max-w-9 items-end overflow-hidden rounded-full bg-white/5 bg-[repeating-linear-gradient(130deg,transparent_0_4px,#ffffff0c_4px_6px)]">
                {counts[index] > 0 && (
                  <span className="flex min-h-7 w-full items-end justify-center rounded-full pb-1 text-xs font-semibold text-primary-foreground motion-safe:transition-[height]"
                    style={{ backgroundColor: metric.color, height: counts[index] / peak * 100 + "%" }}>
                    {counts[index]}
                  </span>
                )}
              </span>
              <span className="grid size-8 place-items-center rounded-full text-sm text-muted-foreground group-aria-pressed:bg-white/10 group-aria-pressed:text-foreground">{day.getDate()}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

function Library({ snapshot }: { snapshot: Snapshot }) {
  const entries = [
    ...snapshot.notes.map(entry => ({ ...entry, href: "/notes", icon: NotebookPen })),
    ...snapshot.diary.map(entry => ({ ...entry, href: "/diary", icon: BookOpen })),
  ].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
  return (
    <section className="min-w-0">
      <h2 className="mb-1 flex min-h-11 items-center text-xl font-semibold tracking-tight">Мои записи</h2>
      <div className="grid grid-cols-3 gap-2">
        {[
          { label: "Заметки", href: "/notes", count: snapshot.notes.length, icon: NotebookPen, color: "#ffdaa3" },
          { label: "Дневник", href: "/diary", count: snapshot.diary.length, icon: BookOpen, color: "#d1baff" },
          { label: "Цели", href: "/goals", count: snapshot.goals.length, icon: Target, color: "#f6bad6" },
        ].map(({ label, href, count, icon: Icon, color }) => (
          <Link key={href} href={href} className="rounded-3xl bg-card p-3 hover:bg-accent sm:p-4">
            <span className="flex flex-wrap items-center justify-between gap-1 text-xl font-semibold">
              <Icon style={{ color }} className="size-5" />{count}
            </span>
            <p className="mt-2 text-sm text-muted-foreground">{label}</p>
          </Link>
        ))}
      </div>
      {entries.length > 0 && (
        <div className="mt-3 divide-y rounded-3xl bg-card px-4">
          {entries.slice(0, 5).map(({ id, title, href, icon: Icon, createdAt }) => (
            <Link href={href} key={href + id} className="flex min-h-14 items-center gap-3 py-2 hover:text-primary">
              <Icon className={cn("size-[18px] shrink-0", href === "/notes" ? "text-[#ffdaa3]" : "text-[#d1baff]")} />
              <span className="flex-1 truncate">{title}</span>
              <time className="text-xs text-muted-foreground">{shortDate.format(new Date(createdAt))}</time>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}

export function Overview({ snapshot }: { snapshot: Snapshot }) {
  const { date, today, select } = useSelectedDay();
  const current = new Date(date + "T12:00:00");
  const { user } = useCloud();
  const name = user?.displayName?.trim().split(/\s+/)[0];
  const tracker = useHabits();
  const { records: habits } = tracker;
  const tasksByDay = new Map<string, number>();
  for (const task of snapshot.tasks) {
    const key = dateKey(new Date(task.createdAt));
    tasksByDay.set(key, (tasksByDay.get(key) ?? 0) + 1);
  }
  const week = Array.from({ length: 7 }, (_, index) => {
    const day = shiftDay(current, index - 3);
    const key = dateKey(day);
    return {
      day, key,
      tasks: tasksByDay.get(key) ?? 0,
      plans: snapshot.plans.filter(plan => plan.date === key).length,
      habits: habits?.filter(habit => habit.days.includes(key)).length ?? 0,
    };
  });

  return (
    <>
      <header>
        <div className="flex items-center justify-between gap-3">
          <h1 className="text-[28px] leading-tight font-semibold tracking-[-0.025em] text-balance [overflow-wrap:anywhere] sm:text-4xl">
            {greeting()}{name ? ", " + name : ""}!
          </h1>
          <ProfileShortcut />
        </div>
        <Calendar compact value={date} onChange={select} />
        <div className="mt-3 grid grid-cols-7 justify-items-center gap-1 sm:gap-2">
          {week.map(({ key, day, plans, habits: checked }) => (
            <button key={key} aria-pressed={key === date} aria-current={key === today ? "date" : undefined}
              aria-label={shortDate.format(day)} onClick={() => select(key)}
              className="group flex w-full flex-col items-center gap-2 rounded-3xl text-sm text-muted-foreground capitalize">
              <span className="group-aria-pressed:font-semibold group-aria-pressed:text-foreground">{weekday.format(day)}</span>
              <span className="relative grid aspect-square w-full max-w-12 place-items-center rounded-full bg-card text-base font-semibold text-foreground transition-colors group-hover:bg-accent group-aria-pressed:bg-primary group-aria-pressed:text-primary-foreground group-active:scale-95">
                {day.getDate()}
                {habits?.length && checked === habits.length
                  ? <Check className="absolute -right-0.5 -bottom-0.5 size-4 rounded-full bg-[#b2e8cc] p-0.5 text-primary-foreground" />
                  : plans > 0 && <span className="absolute bottom-1 size-1 rounded-full bg-current" />}
              </span>
            </button>
          ))}
        </div>
      </header>
      <div className="grid items-start gap-5 lg:grid-cols-2 lg:gap-7">
        <div className="contents lg:grid lg:min-w-0 lg:gap-5">
          <DailyHabits date={date} today={today} habits={tracker} />
          <div className="max-lg:order-2"><TaskSummary tasks={snapshot.tasks} /></div>
          <div className="max-lg:order-4"><Library snapshot={snapshot} /></div>
        </div>
        <div className="contents lg:grid lg:min-w-0 lg:gap-5 lg:pt-2">
          <DayPlan date={date} plans={snapshot.plans.filter(plan => plan.date === date)} />
          <div className="max-lg:order-3"><WeeklyActivity week={week} date={date} select={select} /></div>
        </div>
      </div>
    </>
  );
}
