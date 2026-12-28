"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { isCalendarDate } from "@/lib/local-data";
import {
  Bike, BookOpen, Brain, Droplet, Dumbbell, Flame, Footprints, Moon, Music, Sprout, Sun,
} from "lucide-react";
import { dateKey, shiftDay } from "@/components/calendar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EditorDialog } from "@/components/workspace-ui";
import { useTracker, type TrackerRow } from "@/hooks/use-tracker";

export type Habit = TrackerRow<"habits">;

export function useSelectedDay() {
  const selected = useSearchParams().get("date");
  const [today, setToday] = useState(() => dateKey(new Date()));
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    function scheduleMidnight() {
      clearTimeout(timer);
      const now = new Date();
      const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
      timer = setTimeout(refresh, midnight.getTime() - now.getTime());
    }
    function refresh() {
      setToday(dateKey(new Date()));
      scheduleMidnight();
    }
    scheduleMidnight();
    document.addEventListener("visibilitychange", refresh);
    window.addEventListener("pageshow", refresh);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", refresh);
      window.removeEventListener("pageshow", refresh);
    };
  }, []);
  function select(key: string) {
    const url = new URL(window.location.href);
    if (key === today) url.searchParams.delete("date");
    else url.searchParams.set("date", key);
    window.history.replaceState(null, "", url);
  }
  return { today, date: isCalendarDate(selected) ? selected : today, select };
}

const symbols = [
  { id: "sun", icon: Sun, color: "#ffdaa3", label: "Солнце" },
  { id: "water", icon: Droplet, color: "#aad7ff", label: "Вода" },
  { id: "book", icon: BookOpen, color: "#d1baff", label: "Чтение" },
  { id: "walk", icon: Footprints, color: "#b2e8cc", label: "Прогулка" },
  { id: "workout", icon: Dumbbell, color: "#ffb9aa", label: "Тренировка" },
  { id: "sleep", icon: Moon, color: "#b5bfff", label: "Сон" },
  { id: "study", icon: Brain, color: "#f6bad6", label: "Учёба" },
  { id: "plant", icon: Sprout, color: "#c4e8a4", label: "Росток" },
  { id: "bike", icon: Bike, color: "#91dedc", label: "Велосипед" },
  { id: "music", icon: Music, color: "#f8c5a1", label: "Музыка" },
];

export function habitSymbol(habit: Habit) {
  const chosen = symbols.find(symbol => symbol.id === habit.icon);
  if (chosen) return chosen;
  // Give existing habits a stable colour even before an icon is chosen.
  return symbols[habit.id.charCodeAt(0) % symbols.length];
}

export function useHabits() {
  const { records, save, error } = useTracker("habits");
  const [failure, setFailure] = useState("");
  const [draft, setDraft] = useState<Habit | null>(null);

  function commit(update: (items: Habit[]) => Habit[]) {
    const saved = save(update);
    setFailure(saved ? "" : "Не удалось сохранить привычки на устройстве.");
    return saved;
  }

  function create() {
    setFailure("");
    const icon = symbols[(records?.length ?? 0) % symbols.length].id;
    setDraft({ id: "", title: "", days: [], icon });
  }

  function toggle(id: string, date: string) {
    if (date > dateKey(new Date())) return;
    commit(items => items.map(item => {
      if (item.id !== id) return item;
      const days = new Set(item.days);
      if (days.has(date)) days.delete(date);
      else days.add(date);
      return { ...item, days: [...days] };
    }));
  }

  function submit() {
    if (!draft?.title.trim()) return;
    const title = draft.title.trim();
    const saved = commit(items => {
      if (!draft.id) return [...items, { ...draft, id: crypto.randomUUID(), title }];
      return items.map(item => item.id === draft.id ? { ...item, title, icon: draft.icon } : item);
    });
    if (saved) setDraft(null);
  }

  return { records, error, failure, draft, setDraft, create, toggle, submit, commit };
}

export function HabitEditor({ habits }: { habits: ReturnType<typeof useHabits> }) {
  const { draft, setDraft, submit, failure } = habits;
  return (
    <EditorDialog open={!!draft} title={draft?.id ? "Изменить привычку" : "Новая привычка"}
      description="Отметки сохраняются на этом устройстве." onClose={() => setDraft(null)}>
      {draft && (
        <form className="grid gap-5" onSubmit={event => { event.preventDefault(); submit(); }}>
          <label className="grid gap-2 font-medium">
            Название привычки
            <Input autoFocus required maxLength={120} placeholder="Например, читать 20 минут" value={draft.title}
              onChange={event => setDraft({ ...draft, title: event.target.value })} />
          </label>
          <fieldset>
            <legend className="mb-3 font-medium">Значок</legend>
            <div className="grid grid-cols-5 justify-items-center gap-2">
              {symbols.map(({ id, label, icon: Icon, color }) => (
                <button key={id} type="button" aria-pressed={habitSymbol(draft).id === id} aria-label={label}
                  className="grid aspect-square w-full max-w-13 place-items-center rounded-2xl text-primary-foreground aria-pressed:ring-2 aria-pressed:ring-foreground aria-pressed:ring-offset-2 aria-pressed:ring-offset-card motion-safe:transition-transform active:scale-95"
                  style={{ backgroundColor: color }} onClick={() => setDraft({ ...draft, icon: id })}>
                  <Icon aria-hidden className="size-6" />
                </button>
              ))}
            </div>
          </fieldset>
          {failure && <p role="alert">{failure}</p>}
          <Button type="submit" className="h-12" disabled={!draft.title.trim()}>Сохранить</Button>
        </form>
      )}
    </EditorDialog>
  );
}

function streak(days: Set<string>) {
  const today = new Date();
  let day = days.has(dateKey(today)) ? today : shiftDay(today, -1);
  let count = 0;
  while (days.has(dateKey(day))) {
    count++;
    day = shiftDay(day, -1);
  }
  return count;
}

const plural = new Intl.PluralRules("ru-RU");

export function HabitIdentity({ habit }: { habit: Habit }) {
  const { icon: Icon, color } = habitSymbol(habit);
  const count = streak(new Set(habit.days));
  const form = plural.select(count);
  const unit = form === "one" ? "день" : form === "few" ? "дня" : "дней";
  return (
    <>
      <span className="grid size-11 shrink-0 place-items-center rounded-2xl text-primary-foreground" style={{ backgroundColor: color }}>
        <Icon aria-hidden className="size-[22px]" />
      </span>
      <span className="grid min-w-0 flex-1 gap-0.5">
        <span className="font-semibold tracking-tight [overflow-wrap:anywhere]">{habit.title}</span>
        <span className="flex items-center gap-1 text-xs text-muted-foreground">
          {count > 0 ? <><Flame aria-hidden className="size-3.5 text-[#ffbe91]" />{count} {unit} подряд</> : "Каждый день"}
        </span>
      </span>
    </>
  );
}
