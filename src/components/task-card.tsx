"use client";

import { useId, useState, type FormEvent } from "react";
import { Check, Pencil, Plus, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { MAX_SUBTASKS, type Subtask, type Task } from "@/lib/local-data";
import { cn } from "@/lib/utils";

type Props = {
  task: Task;
  onComplete: (completed: boolean) => void;
  onSubtasksChange: (change: (items: Subtask[]) => Subtask[]) => boolean;
  onRename: () => void;
  onDelete: () => void;
};

export function TaskCard({ task, onComplete, onSubtasksChange, onRename, onDelete }: Props) {
  const titleId = useId();
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState("");
  const subtasks = task.subtasks ?? [];
  const done = subtasks.filter((item) => item.completed).length;

  function setSubtaskCompleted(id: string, completed: boolean) {
    onSubtasksChange((current) => current.map((item) => item.id === id ? { ...item, completed } : item));
  }

  function addSubtask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const title = draft.trim();
    if (!title || subtasks.length >= MAX_SUBTASKS) return;
    const item = { id: crypto.randomUUID(), title, completed: false };
    if (onSubtasksChange((current) => current.length < MAX_SUBTASKS ? [...current, item] : current)) {
      setDraft("");
      setAdding(false);
    }
  }

  return (
    <article
      className={cn("cursor-pointer rounded-3xl border border-white/5 bg-card p-3 transition-colors hover:border-primary/20 sm:px-5 sm:py-4", task.completed && "bg-muted/50")}
      onClick={(event) => {
        if (!(event.target instanceof Element) || event.target.closest("button, input, label, form, a, [role='checkbox']")) return;
        if (window.getSelection()?.type === "Range") return;
        onComplete(!task.completed);
      }}
    >
      <div className="flex items-start">
        <Checkbox
          aria-labelledby={titleId}
          checked={task.completed}
          onCheckedChange={onComplete}
          className="mt-2 ml-1 size-7 rounded-full border-2 border-primary/60 after:-inset-2 [&_svg]:size-4"
        />
        <h2 id={titleId} className={cn("min-w-0 flex-1 px-3 py-2.5 text-base font-semibold [overflow-wrap:anywhere]", task.completed && "text-muted-foreground line-through")}>{task.title}</h2>
        <Button size="icon" variant="ghost" className="text-muted-foreground" aria-label="Редактировать задачу" onClick={onRename}><Pencil className="size-4" /></Button>
        <Button size="icon" variant="ghost" className="text-muted-foreground hover:text-destructive" aria-label="Удалить задачу" onClick={onDelete}><Trash2 className="size-4" /></Button>
      </div>
      {task.date && (
        <time dateTime={task.date} className="ml-11 block text-sm text-primary">
          {new Date(task.date + "T12:00:00").toLocaleDateString("ru-RU", { day: "numeric", month: "long", year: "numeric" })}
        </time>
      )}
      {subtasks.length > 0 && (
        <div className="mt-2 cursor-default rounded-2xl bg-background/40 py-2 pr-1 pl-3 sm:ml-11" onClick={event => event.stopPropagation()}>
          <div className="flex items-center gap-3 py-1 pr-3 text-xs text-muted-foreground">
            <span>Подзадачи</span>
            <div role="progressbar" aria-label="Прогресс подзадач" aria-valuenow={done} aria-valuemax={subtasks.length} className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
              <div className="h-full rounded-full bg-[#9fe3ce] motion-safe:transition-[width]" style={{ width: `${done * 100 / subtasks.length}%` }} />
            </div>
            <span className="tabular-nums">{done} из {subtasks.length}</span>
          </div>
          <ul className="divide-y divide-border/60">
            {subtasks.map(item => (
              <li key={item.id} className="flex items-center gap-2">
                <label className="flex min-h-11 min-w-0 flex-1 cursor-pointer items-center gap-3 py-2">
                  <span className="relative grid size-5 shrink-0 place-items-center">
                    <input type="checkbox" checked={item.completed} onChange={event => setSubtaskCompleted(item.id, event.target.checked)}
                      className="absolute inset-0 size-full cursor-pointer appearance-none rounded-full border-2 border-primary/50 transition-colors checked:border-primary checked:bg-primary focus-visible:ring-2 focus-visible:ring-primary" />
                    {item.completed && <Check aria-hidden className="pointer-events-none relative size-3.5 text-primary-foreground" strokeWidth={3} />}
                  </span>
                  <span className={cn("min-w-0 text-[15px] [overflow-wrap:anywhere]", item.completed && "text-muted-foreground line-through")}>{item.title}</span>
                </label>
                <Button size="icon" variant="ghost" className="text-muted-foreground hover:text-destructive" aria-label={`Удалить подзадачу: ${item.title}`} onClick={() => onSubtasksChange(current => current.filter(subtask => subtask.id !== item.id))}><X className="size-4" /></Button>
              </li>
            ))}
          </ul>
        </div>
      )}
      {adding ? (
        <form onSubmit={addSubtask} className="mt-2 flex items-center gap-1 sm:ml-11">
          <Input autoFocus required maxLength={500} enterKeyHint="done" aria-label="Название подзадачи" placeholder="Новый шаг" className="flex-1" value={draft} onChange={event => setDraft(event.target.value)} />
          <Button type="submit" size="icon" aria-label="Добавить" disabled={!draft.trim()}><Check className="size-5" /></Button>
          <Button type="button" size="icon" variant="ghost" aria-label="Отмена" onClick={() => { setAdding(false); setDraft(""); }}><X className="size-5" /></Button>
        </form>
      ) : subtasks.length < MAX_SUBTASKS && (
        <Button size="sm" variant="ghost" className="mt-1 ml-8 gap-1.5 px-3 text-primary" onClick={() => setAdding(true)}><Plus className="size-4" /> Подзадача</Button>
      )}
    </article>
  );
}
