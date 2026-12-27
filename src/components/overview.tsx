import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, BookOpen, CalendarDays, ChevronRight, Circle, NotebookPen, Target } from "lucide-react";
import type { Snapshot } from "@/lib/local-data";

export function Overview({ snapshot }: { snapshot: Snapshot }) {
  const [offset, setOffset] = useState(0);
  const today = new Date();
  const day = new Date(today);
  day.setDate(today.getDate() + offset);
  const date = day.toLocaleDateString("sv-SE");
  const plans = snapshot.plans.filter(plan => plan.date === date);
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
        <h1 className="mb-5 text-3xl font-semibold tracking-tight first-letter:uppercase">
          {day.toLocaleDateString("ru-RU", { weekday: "long", day: "numeric", month: "long" })}
        </h1>
        <div className="grid grid-cols-7 gap-1.5">
          {Array.from({ length: 7 }, (_, index) => {
            const delta = index - (today.getDay() + 6) % 7;
            const item = new Date(today);
            item.setDate(today.getDate() + delta);
            const hasPlans = snapshot.plans.some(plan => plan.date === item.toLocaleDateString("sv-SE"));
            return (
              <button key={index} aria-pressed={delta === offset} aria-current={delta === 0 ? "date" : undefined}
                onClick={() => setOffset(delta)}
                className="flex flex-col items-center gap-1 rounded-2xl bg-white/5 pt-2 pb-1 text-primary hover:bg-white/10 aria-pressed:bg-primary aria-pressed:text-primary-foreground">
                <span className="text-xs capitalize">{item.toLocaleDateString("ru-RU", { weekday: "short" })}</span>
                <strong>{item.getDate()}</strong>
                <span className={hasPlans ? "size-1 rounded-full bg-current" : "size-1"} />
              </button>
            );
          })}
        </div>
        <Link href="/plans" className="mt-3 flex items-center gap-3 rounded-2xl bg-card px-4 py-3 text-sm">
          <CalendarDays className="size-5 shrink-0 text-primary" />
          <span className="min-w-0 flex-1 truncate">{plans[0]?.title ?? "На этот день планов нет"}</span>
          {plans.length > 1 && <span>+{plans.length - 1}</span>}
          <ChevronRight className="size-4 shrink-0" />
        </Link>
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
