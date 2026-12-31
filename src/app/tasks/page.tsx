"use client";

import { useState, useEffect, Suspense, type FormEvent } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { ListChecks, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StorageStatus, useLocalData } from "@/hooks/use-local-data";
import { PageHeader, EmptyState, EditorDialog, DeleteDialog } from "@/components/workspace-ui";
import { DialogFooter } from "@/components/ui/dialog";
import { Calendar } from "@/components/calendar";
import { TaskCard } from "@/components/task-card";
import { newRecord, type Task } from "@/lib/local-data";

const filters = [
  { value: "active", label: "Активные" },
  { value: "completed", label: "Выполненные" },
  { value: "all", label: "Все" },
] as const;

export default function TasksPage() {
  return <Suspense fallback={<StorageStatus loaded={false} />}><TaskVisit /></Suspense>;
}

function TaskVisit() {
  const pathname = usePathname();
  return pathname === "/tasks" ? <Tasks /> : null;
}

function Tasks() {
  const params = useSearchParams();
  useEffect(() => {
    if (params.get("new") === "1") {
      const url = new URL(window.location.href);
      url.searchParams.delete("new");
      window.history.replaceState(null, "", url);
    }
  }, [params]);
  const { snapshot, loaded, commit, error } = useLocalData();
  const [open, setOpen] = useState(params.get("new") === "1");
  const [query, setQuery] = useState("");
  const [deleting, setDeleting] = useState<Task | null>(null);
  const [date, setDate] = useState("");
  const [title, setTitle] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const [filter, setFilter] = useState<(typeof filters)[number]["value"]>("active");

  const [recentlyCompleted, setRecentlyCompleted] = useState<Set<string>>(() => new Set());

  function updateTask(id: string, change: (task: Task) => Partial<Pick<Task, "title" | "date" | "completed" | "subtasks">>) {
    return commit((current) => ({
      ...current,
      tasks: current.tasks.map((task) => task.id === id
        ? { ...task, ...change(task), updatedAt: new Date().toISOString() }
        : task),
    }));
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;
    const saved = editing
      ? updateTask(editing, () => ({ title: trimmed, date }))
      : commit((current) => ({
        ...current, tasks: [{ ...newRecord(trimmed), date, completed: false }, ...current.tasks],
      }));
    if (saved) {
      if (!editing && filter === "completed") setFilter("active");
      setOpen(false);
      setTitle("");
      setEditing(null);
    }
  }

  const search = query.trim().toLocaleLowerCase();
  const matching = (snapshot?.tasks ?? []).filter(task => task.title.toLocaleLowerCase().includes(search));
  const completed = matching.filter(task => task.completed).length;
  const counts = { active: matching.length - completed, completed, all: matching.length };
  const tasks = matching.filter(task => {
    if (filter === "all") return true;
    if (filter === "completed") return task.completed;
    return !task.completed || recentlyCompleted.has(task.id);
  });

  function createTask() {
    setDate("");
    setTitle("");
    setEditing(null);
    setOpen(true);
  }

  return (
    <section className="space-y-5">
      <PageHeader title="Задачи" description="Отмечайте готовые задачи и разбивайте большие дела на шаги." action={snapshot ? "Новая задача" : undefined} onCreate={createTask} />
      {!snapshot ? <StorageStatus loaded={loaded} /> : <>
        {error && <p role="alert" className="text-destructive">{error}</p>}
        <EditorDialog open={open} title={editing ? "Редактировать задачу" : "Новая задача"} description="Подзадачи можно добавить в карточке задачи." onClose={() => setOpen(false)}>
          <form onSubmit={submit} className="grid gap-5">
            <label className="grid gap-2 font-medium">
              Название
              <Input autoFocus required maxLength={500} enterKeyHint="done" placeholder="Например, собрать чемодан" value={title} onChange={(event) => setTitle(event.target.value)} />
            </label>
            <Calendar optional label="Дата задачи" value={date} onChange={setDate} />
            {error && <p role="alert" className="text-destructive">{error}</p>}
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>Отмена</Button>
              <Button type="submit" disabled={!title.trim()}>{editing ? "Сохранить" : "Добавить"}</Button>
            </DialogFooter>
          </form>
        </EditorDialog>
        <DeleteDialog title={deleting?.title ?? null} error={error} onClose={() => setDeleting(null)} onDelete={() => { if (deleting && commit((current) => ({ ...current, tasks: current.tasks.filter(({ id }) => id !== deleting.id) }))) setDeleting(null); }} />
        <div className="grid gap-3 xl:grid-cols-[1fr_auto]">
          <div className="relative">
            <Search aria-hidden className="pointer-events-none absolute top-1/2 left-4 z-10 size-5 -translate-y-1/2 text-muted-foreground" />
            <Input type="search" aria-label="Поиск задач" placeholder="Найти задачу" className="pl-12" value={query} onChange={(event) => setQuery(event.target.value)} />
          </div>
          <div role="group" aria-label="Фильтр задач" className="flex flex-wrap gap-1 rounded-3xl bg-card p-1">
            {filters.map(({ value, label }) => (
              <Button
                size="sm"
                key={value}
                className="grow gap-1 px-1.5 text-xs sm:gap-2 sm:px-4 sm:text-sm"
                variant={filter === value ? "default" : "ghost"}
                aria-pressed={filter === value}
                onClick={() => setFilter(value)}
              >
                {label}
                <span className="tabular-nums opacity-75">{counts[value]}</span>
              </Button>
            ))}
          </div>
        </div>
        {tasks.length === 0 && (
          <EmptyState icon={search ? Search : ListChecks}>
            <p>{search ? "Задачи с таким названием не найдены." : filter === "completed" ? "Здесь появятся выполненные задачи." : "Что хотите сделать дальше?"}</p>
            {!search && filter !== "completed" && <Button variant="secondary" className="mt-4" onClick={createTask}>Добавить задачу</Button>}
          </EmptyState>
        )}
        <ul className="space-y-3">
          {tasks.map((task) => (
            <li key={task.id}>
              <TaskCard
                task={task}
                onComplete={(completed) => {
                  if (!updateTask(task.id, () => ({ completed }))) return;
                  setRecentlyCompleted((previous) => {
                    const next = new Set(previous);
                    if (completed) next.add(task.id);
                    else next.delete(task.id);
                    return next;
                  });
                }}
                onSubtasksChange={(change) => updateTask(task.id, (current) => ({
                  subtasks: change(current.subtasks ?? []),
                }))}
                onRename={() => { setEditing(task.id); setTitle(task.title); setDate(task.date ?? ""); setOpen(true); }}
                onDelete={() => setDeleting(task)}
              />
            </li>
          ))}
        </ul>
      </>}
    </section>
  );
}
