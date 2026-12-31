"use client";

import { useState, useEffect, type FormEvent } from "react";
import { BookOpen, CalendarDays, Check, NotebookPen, Pencil, RotateCcw, Search, Target, Trash2 } from "lucide-react";
import { PlanChecklist } from "./plan-checklist";
import { Calendar } from "./calendar";
import { PlanEditor } from "./plan-editor";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { StorageStatus, useLocalData } from "@/hooks/use-local-data";
import { PageHeader, EmptyState, EditorDialog, DeleteDialog } from "@/components/workspace-ui";
import { DialogFooter } from "@/components/ui/dialog";
import { newRecord, isCalendarDate, type Entry, type Section } from "@/lib/local-data";

const sections = {
  notes: {
    title: "Заметки", action: "Новая заметка", icon: NotebookPen, color: "bg-[#f8c5a5]/15 text-[#f8c5a5]",
    empty: "Здесь можно хранить идеи, списки и короткие напоминания.",
    field: "Текст заметки", placeholder: "Что хочется запомнить?",
  },
  diary: {
    title: "Дневник", action: "Новая запись", icon: BookOpen, color: "bg-[#c6b6ff]/15 text-[#c6b6ff]",
    empty: "Оставьте первую запись о сегодняшнем дне.",
    field: "Запись", placeholder: "Чем запомнился этот день?",
  },
  plans: {
    title: "Планы", action: "Новый план", icon: CalendarDays, color: "bg-primary/15 text-primary",
    empty: "Составьте расписание, список дел или план в свободной форме.",
    field: "Текст плана", placeholder: "Что запланировано?",
  },
  goals: {
    title: "Цели", action: "Новая цель", icon: Target, color: "bg-[#9fe3ce]/15 text-[#9fe3ce]",
    empty: "Запишите цель и первый шаг к ней.",
    field: "Описание цели", placeholder: "С чего начнёте и как поймёте, что достигли цели?",
  },
};

const created = new Intl.DateTimeFormat("ru-RU", {
  day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit",
});

export function Entries({ section, startNew, initialDate }: { initialDate?: string; section: Exclude<Section, "tasks">; startNew: boolean }) {
  const { snapshot, loaded, commit, error } = useLocalData();
  const [draft, setDraft] = useState<{ id?: string; title: string; text: string; date?: string; completed?: boolean } | null>(startNew ? { title: "", text: "", date: initialDate && isCalendarDate(initialDate) ? initialDate : section === "plans" ? new Date().toLocaleDateString("sv-SE") : "", completed: false } : null);
  const [deleting, setDeleting] = useState<Entry | null>(null);
  const [query, setQuery] = useState("");
  useEffect(() => {
    if (startNew) {
      const url = new URL(window.location.href);
      url.searchParams.delete("new");
      url.searchParams.delete("date");
      window.history.replaceState(null, "", url);
    }
  }, [startNew]);
  const diary = section === "diary";
  const details = sections[section];
  const Icon = details.icon;
  const today = () => new Date().toLocaleDateString("sv-SE");
  const createDraft = () => setDraft({ title: "", text: "", date: section === "plans" ? today() : "", completed: false });

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft?.text.trim() || draft.text.length > 100000) return;
    if (draft.date && !isCalendarDate(draft.date)) return;
    const extra = section === "plans" ? { date: draft.date ?? "" } : section === "goals" ? { date: draft.date ?? "", completed: draft.completed ?? false } : {};
    const title = draft.title.trim() || "Без названия";
    const text = draft.text.trim();
    if (commit((current) => ({
      ...current,
      [section]: draft.id
        ? current[section].map((entry) => entry.id === draft.id
          ? { ...entry, title, text, ...extra, updatedAt: new Date().toISOString() }
          : entry)
        : [...current[section], { ...newRecord(title), text, ...extra }],
    }))) setDraft(null);
  }

  function remove(entry: Entry) {
    if (commit((current) => ({
      ...current, [section]: current[section].filter(({ id }) => id !== entry.id),
    }))) { setDeleting(null); if (draft?.id === entry.id) setDraft(null); }
  }

  const search = query.trim().toLocaleLowerCase();
  const entries = snapshot?.[section]
    .filter(({ title, text }) => `${title}\n${text}`.toLocaleLowerCase().includes(search))
    .sort((a, b) => diary
      ? Date.parse(b.createdAt) - Date.parse(a.createdAt)
      : Date.parse(b.updatedAt) - Date.parse(a.updatedAt));

  return (
    <section className="space-y-5">
      <PageHeader
        title={details.title}
        description={snapshot && snapshot[section].length > 1 ? (diary ? "Сначала новые записи" : "Сначала недавно изменённые") : ""}
        action={snapshot ? details.action : undefined}
        onCreate={createDraft}
      />
      {!snapshot ? <StorageStatus loaded={loaded} /> : <>
        {error && <p role="alert" className="text-destructive">{error}</p>}
        <EditorDialog open={!!draft} title={draft?.id ? "Редактировать запись" : details.action} description="Заголовок можно оставить пустым." onClose={() => setDraft(null)}>
        {draft && (
          <form onSubmit={submit} className="grid min-w-0 gap-4">
            <label className="grid min-w-0 gap-2 font-medium">Заголовок
              <Input autoFocus maxLength={500} placeholder="Без названия" value={draft.title} onChange={(event) => setDraft({ ...draft, title: event.target.value })} />
            </label>
            {(section === "plans" || section === "goals") && (
              <Calendar optional label={section === "plans" ? "Дата плана" : "Дата цели"} value={draft.date ?? ""} onChange={date => setDraft({ ...draft, date })} />
            )}
            {section === "plans" ? (
              <PlanEditor text={draft.text} onChange={text => setDraft({ ...draft, text })} />
            ) : (
              <div className="grid min-w-0 gap-2">
                <label htmlFor="entry-text" className="font-medium">{details.field}</label>
                <Textarea id="entry-text" required maxLength={100000} rows={6}
                  className={cn("min-h-36", diary && "min-h-48")}
                  placeholder={details.placeholder} value={draft.text} onChange={event => setDraft({ ...draft, text: event.target.value })} />
              </div>
            )}
            {error && <p role="alert" className="text-destructive">{error}</p>}
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDraft(null)}>Отмена</Button>
              <Button type="submit" disabled={!draft.text.trim() || draft.text.length > 100000}>Сохранить</Button>
            </DialogFooter>
          </form>
        )}
        </EditorDialog>
        <DeleteDialog title={deleting?.title ?? null} error={error} onClose={() => setDeleting(null)} onDelete={() => { if (deleting) remove(deleting); }} />
        <div className="flex items-center gap-3">
          <div className="relative min-w-0 flex-1">
            <Search aria-hidden className="pointer-events-none absolute top-1/2 left-4 z-10 size-5 -translate-y-1/2 text-muted-foreground" />
            <Input type="search" aria-label="Поиск записей" placeholder="Поиск по заголовку и тексту" className="pl-12" value={query} onChange={event => setQuery(event.target.value)} />
          </div>
          {search && <span role="status" className="shrink-0 text-sm text-muted-foreground">Найдено: {entries?.length}</span>}
        </div>
        {entries?.length === 0 && (
          <EmptyState icon={search ? Search : Icon}>
            <p>{search ? "Ничего не найдено. Попробуйте другой запрос." : details.empty}</p>
            {!search && <Button variant="secondary" className="mt-4" onClick={createDraft}>Создать</Button>}
          </EmptyState>
        )}
        <div className={cn("grid items-start gap-3", section === "notes" && "lg:grid-cols-2")}>
          {entries?.map(entry => (
            <article key={entry.id} className="min-w-0 space-y-3 rounded-3xl border border-white/5 bg-card p-4 sm:p-5">
              <header className="flex items-center gap-2">
                <span className={cn("grid size-10 shrink-0 place-items-center rounded-2xl", details.color)}>
                  <Icon aria-hidden className="size-5" />
                </span>
                <div className="min-w-0 flex-1 pl-1 text-xs text-muted-foreground">
                  {"date" in entry && typeof entry.date === "string" && entry.date !== "" && (
                    <time className="mb-1 block text-sm font-medium text-primary" dateTime={entry.date}>
                      На {new Date(`${entry.date}T12:00:00`).toLocaleDateString("ru-RU", { day: "numeric", month: "long", year: "numeric" })}
                    </time>
                  )}
                  {"completed" in entry && <p className="mb-1 text-sm font-medium text-[#9fe3ce]">{entry.completed ? "Цель достигнута" : "В процессе"}</p>}
                  <time dateTime={entry.createdAt}>{created.format(new Date(entry.createdAt))}</time>
                </div>
                <div className="-mr-2 flex text-muted-foreground">
                  <Button size="icon" aria-label="Редактировать" variant="ghost" disabled={!!draft} onClick={() => setDraft(entry)}><Pencil className="size-4" /></Button>
                  <Button size="icon" aria-label="Удалить" variant="ghost" className="hover:text-destructive" onClick={() => setDeleting(entry)}><Trash2 className="size-4" /></Button>
                </div>
              </header>
              <h2 className="text-xl font-semibold tracking-tight [overflow-wrap:anywhere]">{entry.title}</h2>
              {section === "plans" ? <PlanChecklist plan={entry} /> : (
                <p className="max-w-prose text-base leading-relaxed whitespace-pre-wrap text-foreground/85 [overflow-wrap:anywhere]">{entry.text}</p>
              )}
              {section === "goals" && "completed" in entry && (
                <Button size="sm" variant="secondary" className="mt-1 h-11" onClick={() => commit(current => ({
                  ...current,
                  goals: current.goals.map(goal => goal.id === entry.id
                    ? { ...goal, completed: !goal.completed, updatedAt: new Date().toISOString() }
                    : goal),
                }))}>
                  {entry.completed ? <RotateCcw className="size-4" /> : <Check className="size-4 text-[#9fe3ce]" />}
                  {entry.completed ? "Вернуть в работу" : "Цель достигнута"}
                </Button>
              )}
            </article>
          ))}
        </div>
      </>}
    </section>
  );
}
