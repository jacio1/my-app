"use client";

import { useState } from "react";
import { Check, ChevronLeft, ChevronRight, Flame, Pencil, Trash2 } from "lucide-react";
import { Calendar, dateKey, shiftDay } from "@/components/calendar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DeleteDialog, EditorDialog, EmptyState, PageHeader } from "@/components/workspace-ui";
import { useTracker, type TrackerRow } from "@/hooks/use-tracker";

type Habit = TrackerRow<"habits">;

function streak(days: Set<string>, today: Date) {
  let day = days.has(dateKey(today)) ? today : shiftDay(today, -1);
  let count = 0;
  while (days.has(dateKey(day))) {
    count++;
    day = shiftDay(day, -1);
  }
  return count;
}

export default function Habits() {
  const { records, save, error } = useTracker("habits");
  const [draft, setDraft] = useState<Habit | null>(null);
  const [deleting, setDeleting] = useState<Habit | null>(null);
  const [selected, setSelected] = useState("");
  const [failure, setFailure] = useState("");
  const today = new Date();
  const date = selected || dateKey(today);
  const current = new Date(date + "T12:00:00");
  const monday = shiftDay(current, -(current.getDay() + 6) % 7);
  const week = Array.from({ length: 7 }, (_, index) => shiftDay(monday, index));
  if (error) return <p role="alert">Не удалось прочитать привычки на устройстве.</p>;
  if (!records) return null;
  const done = records.filter(habit => habit.days.includes(date)).length;

  function commit(update: (items: Habit[]) => Habit[]) {
    const saved = save(update);
    setFailure(saved ? "" : "Не удалось сохранить привычки на устройстве.");
    return saved;
  }

  return (
    <section className="space-y-5">
      <PageHeader title="Привычки" description="Ежедневные отметки на этом устройстве." action="Новая привычка"
        onCreate={() => setDraft({ id: "", title: "", days: [] })} />
      <div className="rounded-3xl bg-primary p-5 text-primary-foreground">
        <p className="text-sm">{current.toLocaleDateString("ru-RU", { day: "numeric", month: "long" })}</p>
        <p className="my-2 text-3xl font-semibold">Выполнено {done} из {records.length}</p>
        <div className="h-2 overflow-hidden rounded-full bg-white/40">
          <div className="h-full rounded-full bg-primary-foreground transition-all" style={{ width: (records.length ? done / records.length * 100 : 0) + "%" }} />
        </div>
      </div>
      <div className="flex items-start justify-between gap-1">
        <Button size="icon" variant="ghost" aria-label="Предыдущая неделя" onClick={() => setSelected(dateKey(shiftDay(current, -7)))}><ChevronLeft /></Button>
        <Calendar value={date} onChange={setSelected} />
        <Button size="icon" variant="ghost" aria-label="Следующая неделя" onClick={() => setSelected(dateKey(shiftDay(current, 7)))}><ChevronRight /></Button>
      </div>
      {failure && <p role="alert">{failure}</p>}
      {!records.length && <EmptyState>Добавьте привычку, чтобы отмечать её каждый день.</EmptyState>}
      {records.map(habit => {
        const days = new Set(habit.days);
        return (
          <article key={habit.id} className="rounded-3xl border bg-card p-3 sm:p-5">
            <div className="mb-4 flex items-center gap-1">
              <div className="mr-auto min-w-0">
                <h2 className="text-lg font-semibold break-words">{habit.title}</h2>
                <p className="flex items-center gap-1 text-xs text-primary"><Flame className="size-4" />Дней подряд · {streak(days, today)}</p>
              </div>
              <Button variant="ghost" size="icon" aria-label="Изменить привычку" onClick={() => setDraft(habit)}><Pencil /></Button>
              <Button variant="ghost" size="icon" aria-label="Удалить привычку" onClick={() => setDeleting(habit)}><Trash2 /></Button>
            </div>
            <div className="grid grid-cols-7 gap-1">
              {week.map(day => {
                const key = dateKey(day);
                return (
                  <button key={key} disabled={key > dateKey(today)} aria-pressed={days.has(key)}
                    aria-label={habit.title + ", " + key} aria-current={date === key ? "date" : undefined}
                    className="grid justify-items-center gap-2 rounded-2xl bg-white/5 py-3 text-xs capitalize aria-[current=date]:ring-1 aria-[current=date]:ring-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground disabled:opacity-40"
                    onClick={() => {
                      setSelected(key);
                      commit(items => items.map(item => {
                        if (item.id !== habit.id) return item;
                        const next = new Set(item.days);
                        if (next.has(key)) next.delete(key);
                        else next.add(key);
                        return { ...item, days: [...next] };
                      }));
                    }}>
                    {day.toLocaleDateString("ru-RU", { weekday: "short" })}
                    {days.has(key) ? <Check className="size-5" /> : <span className="text-base leading-5">{day.getDate()}</span>}
                  </button>
                );
              })}
            </div>
          </article>
        );
      })}
      <EditorDialog open={!!draft} title={draft?.id ? "Изменить привычку" : "Новая привычка"} description="Отмечайте выполнение в календаре." onClose={() => setDraft(null)}>
        {draft && <form className="grid gap-4" onSubmit={event => {
          event.preventDefault();
          const title = draft.title.trim();
          if (title && commit(items => draft.id ? items.map(item => item.id === draft.id ? { ...item, title } : item)
            : [...items, { title, id: crypto.randomUUID(), days: [] }])) setDraft(null);
        }}>
          <Input autoFocus required maxLength={120} aria-label="Название привычки" placeholder="Например, читать 20 минут" value={draft.title} onChange={event => setDraft({ ...draft, title: event.target.value })} />
          {failure && <p role="alert">{failure}</p>}
          <Button type="submit" disabled={!draft.title.trim()}>Сохранить</Button>
        </form>}
      </EditorDialog>
      <DeleteDialog title={deleting?.title ?? null} error={failure} onClose={() => setDeleting(null)} onDelete={() => {
        if (commit(items => items.filter(item => item.id !== deleting?.id))) setDeleting(null);
      }} />
    </section>
  );
}
