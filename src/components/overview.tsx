import { useState } from "react";
import { Calendar, dateKey, shiftDay } from "./calendar";
import { PlanChecklist } from "./plan-checklist";
import { planItems } from "@/lib/plan-items";
import Link from "next/link";
import { ArrowUpRight, BookOpen, CalendarDays, ChevronRight, Circle, NotebookPen, Target } from "lucide-react";
import type { Snapshot } from "@/lib/local-data";

export function Overview({ snapshot }: { snapshot: Snapshot }) {
  const [selected, setSelected] = useState("");
  const today = new Date();
  const date = selected || dateKey(today);
  const day = new Date(date + "T12:00:00");
  const week = Array.from({ length: 7 }, (_, index) => shiftDay(day, index - 3));
  const activity = week.map(item => ({
    date: item,
    tasks: snapshot.tasks.filter(task => dateKey(new Date(task.createdAt)) === dateKey(item)).length,
    plans: snapshot.plans.filter(plan => plan.date === dateKey(item)).length,
  }));
  const emptyWeek = activity.every(item => !item.tasks && !item.plans);
  const peak = Math.max(1, ...activity.flatMap(item => [item.tasks, item.plans]));
  const plans = snapshot.plans.filter(plan => plan.date === date);
  const steps = plans.flatMap(plan => planItems(plan.text));
  const finished = steps.filter(step => step.completed).length;
  const progress = steps.length ? Math.round(finished * 100 / steps.length) : 0;
  const active = snapshot.tasks.filter(task => !task.completed);
  const total = snapshot.tasks.length;
  const done = total - active.length;
  const percent = total ? Math.round(done / total * 100) : 0;
  const entries = [
    ...snapshot.notes.map(entry => ({ ...entry, href: "/notes", icon: NotebookPen })),
    ...snapshot.diary.map(entry => ({ ...entry, href: "/diary", icon: BookOpen })),
  ].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));

  return (
    <>
      <section>
        <h1 className="sr-only">Обзор</h1>
        <Calendar value={date} onChange={setSelected} />
        <div className="mt-5 grid grid-cols-7 gap-1.5">
          {week.map(item => {
            const key = dateKey(item);
            const hasPlans = snapshot.plans.some(plan => plan.date === key);
            return (
              <button key={key} aria-pressed={key === date} aria-current={key === dateKey(today) ? "date" : undefined}
                onClick={() => setSelected(key)}
                className="flex flex-col items-center gap-1 rounded-2xl bg-white/5 pt-2 pb-1 text-primary hover:bg-white/10 aria-pressed:bg-primary aria-pressed:text-primary-foreground">
                <span className="text-xs capitalize">{item.toLocaleDateString("ru-RU", { weekday: "short" })}</span>
                <strong>{item.getDate()}</strong>
                <span className={hasPlans ? "size-1 rounded-full bg-current" : "size-1"} />
              </button>
            );
          })}
        </div>
        <Link href={`/plans?new=1&date=${date}`} className="mt-3 flex items-center gap-3 rounded-2xl bg-card px-4 py-3 text-sm">
          <CalendarDays className="size-5 shrink-0 text-primary" />
          <span className="min-w-0 flex-1 truncate">Составить план на {day.toLocaleDateString("ru-RU", { day: "numeric", month: "long" })}</span>

          <ChevronRight className="size-4 shrink-0" />
        </Link>
        {steps.length > 0 && (
          <section className="mt-4 rounded-3xl border bg-card p-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-semibold">План на день</h2>
              <span className="text-xl font-semibold text-primary tabular-nums">{progress}%</span>
            </div>
            <div role="progressbar" aria-label="Выполнение плана" aria-valuenow={progress} className="my-3 h-2 overflow-hidden rounded-full bg-white/10">
              <div className="h-full rounded-full bg-primary motion-safe:transition-all" style={{ width: progress + "%" }} />
            </div>
            <p className="text-sm text-muted-foreground">Выполнено {finished} из {steps.length}</p>
          </section>
        )}
        {plans.map(plan => (
          <article key={plan.id} className="mt-3 space-y-2 rounded-3xl bg-card p-4">
            <Link href="/plans" className="flex items-center justify-between gap-2 font-semibold break-words">
              {plan.title}<ChevronRight className="size-4 shrink-0 text-muted-foreground" />
            </Link>
            <PlanChecklist plan={plan} />
          </article>
        ))}
      </section>
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-6 sm:gap-3">
        <Link href="/tasks" className="relative col-span-3 flex items-center justify-between overflow-hidden rounded-3xl bg-linear-to-br from-primary to-[#799edb] p-5 text-primary-foreground">
          <div>
            <h2 className="font-semibold">Мои задачи</h2>
            <p className="mt-3 text-3xl font-semibold">{active.length}</p>
            <p className="text-sm">В работе</p>
          </div>
          <div className="grid size-24 place-items-center rounded-full" style={{ background: `conic-gradient(#14213b ${percent}%, #ffffff55 0)` }}>
            <span className="grid size-20 place-content-center rounded-full bg-primary text-center text-xl font-semibold">{percent}%<small className="text-xs font-normal">{done} из {total}</small></span>
          </div>
        </Link>
        {[
          { label: "Заметки", href: "/notes", count: snapshot.notes.length, icon: NotebookPen },
          { label: "Дневник", href: "/diary", count: snapshot.diary.length, icon: BookOpen },
          { label: "Цели", href: "/goals", count: snapshot.goals.length, icon: Target },
        ].map(({ label, href, count, icon: Icon }) => (
          <Link key={href} href={href} className="rounded-3xl border bg-card p-3 hover:bg-accent lg:p-5">
            <div className="flex items-center justify-between text-primary"><Icon className="size-5" /><ArrowUpRight className="size-4 opacity-60" /></div>
            <p className="mt-4 text-2xl font-semibold">{count}</p>
            <p className="text-sm text-muted-foreground">{label}</p>
          </Link>
        ))}
      </div>
      <section className="rounded-3xl border bg-card p-5">
        <h2 className="text-xl font-semibold tracking-tight">Неделя в цифрах</h2>
        <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted-foreground">
          <span className="flex items-center gap-2"><i className="size-2 rounded-full bg-primary" />Создано задач</span>
          <span className="flex items-center gap-2"><i className="size-2 rounded-full bg-[#6684b8]" />Планов на день</span>
        </div>
        <div className="relative mt-5 grid grid-cols-7 bg-[repeating-linear-gradient(to_top,transparent_0_31px,#ffffff0d_31px_32px)]">
          {emptyWeek && <p className="pointer-events-none absolute inset-x-0 top-12 text-center text-sm text-muted-foreground">За эти дни нет задач и планов</p>}
          {activity.map(({date: item, tasks, plans}) => (
            <button key={dateKey(item)} onClick={() => setSelected(dateKey(item))}
              aria-label={item.toLocaleDateString("ru-RU") + ", задач: " + tasks + ", планов: " + plans}
              aria-pressed={dateKey(item) === date} className="flex flex-col items-center gap-2 rounded-xl hover:bg-white/5">
              <span className="flex h-32 items-end gap-1">
                {[tasks, plans].map((count, i) => (
                  <span key={i} style={{height: count ? (count / peak * 80) + "%" : 3}}
                    className={i ? "relative w-2.5 rounded-full bg-[#6684b8] sm:w-4" : "relative w-2.5 rounded-full bg-primary sm:w-4"}>
                    {count > 0 && <span className="absolute -top-5 left-1/2 -translate-x-1/2 text-xs">{count}</span>}
                  </span>
                ))}
              </span>
              <span className={dateKey(item) === date ? "rounded-full bg-primary px-2 py-1 text-xs text-background" : "py-1 text-xs text-muted-foreground"}>{item.getDate()}</span>
            </button>
          ))}
        </div>
      </section>
      <div className="grid gap-6 lg:grid-cols-2">
        {[
          { title: "Активные задачи", empty: "Нет активных задач", rows: active.map(task => ({ ...task, href: "/tasks", icon: Circle })) },
          { title: "Последние записи", empty: "Пока нет записей", rows: entries },
        ].map(({ title, rows, empty }) => (
          <section key={title} className="min-w-0">
            <h2 className="mb-3 text-xl font-semibold tracking-tight">{title}</h2>
            <div className="divide-y rounded-3xl bg-card px-4">
              {!rows.length && <p className="py-6 text-sm text-muted-foreground">{empty}</p>}
              {rows.slice(0, 5).map(({ id, title, href, icon: Icon }) => (
                <Link href={href} key={href + id} className="flex items-center gap-3 py-4 hover:text-primary">
                  <Icon className="size-5 shrink-0 text-primary" />
                  <span className="flex-1 truncate">{title}</span>
                  <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
                </Link>
              ))}
            </div>
          </section>
        ))}
      </div>
    </>
  );
}
