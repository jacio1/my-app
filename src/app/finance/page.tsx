"use client";

import { useState, type FormEvent } from "react";
import {
  ArrowDownLeft, ArrowUpRight, BriefcaseBusiness, Bus, ChevronLeft, ChevronRight,
  Coffee, Gift, House, Popcorn, ShoppingBasket, Tag, Trash2, Wallet,
} from "lucide-react";
import { Calendar, dateKey } from "@/components/calendar";
import { Amount, calculate } from "@/components/amount";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DeleteDialog, EditorDialog, EmptyState, PageHeader } from "@/components/workspace-ui";
import { useTracker, type TrackerRow } from "@/hooks/use-tracker";

type Transaction = TrackerRow<"finance">;

const currency = new Intl.NumberFormat("ru-RU", { style: "currency", currency: "RUB" });
const money = (cents: number) => currency.format(cents / 100);
const categoryIcons = new Map([
  ["Продукты", ShoppingBasket], ["Транспорт", Bus], ["Дом", House], ["Досуг", Popcorn],
  ["Кофе", Coffee], ["Зарплата", BriefcaseBusiness], ["Подарки", Gift],
]);
const colors = ["#a7c7ff", "#ffc9a9", "#cdbafa", "#9ae4cc", "#f7b7cf", "#fee092"];

function summarize(items: Transaction[]) {
  let earned = 0;
  let spent = 0;
  const expenses = new Map<string, number>();
  for (const item of items) {
    if (item.cents > 0) {
      earned += item.cents;
    } else if (item.cents < 0) {
      spent -= item.cents;
      expenses.set(item.title, (expenses.get(item.title) ?? 0) - item.cents);
    }
  }
  const categories = [...expenses].sort((a, b) => b[1] - a[1]).map(([title, cents], index) => ({
    title, cents, share: cents / spent * 100, color: colors[index % colors.length],
  }));
  return { earned, spent, categories };
}

function TransactionEditor({ initial, records, onSave }: {
  initial: Transaction;
  records: Transaction[];
  onSave: (item: Transaction) => boolean;
}) {
  const [income, setIncome] = useState(initial.cents > 0);
  const [amount, setAmount] = useState(initial.id ? String(Math.abs(initial.cents) / 100).replace(".", ",") : "");
  const [title, setTitle] = useState(initial.title);
  const [date, setDate] = useState(initial.date);
  const [failed, setFailed] = useState(false);
  const result = calculate(amount);
  const defaults = income ? ["Зарплата", "Подарки"] : ["Продукты", "Транспорт", "Дом", "Досуг"];
  const recent = records.filter(row => (row.cents > 0) === income).map(row => row.title);
  const suggestions = [...new Set([...recent, ...defaults])];

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!result || !title.trim()) return;
    const saved = onSave({
      id: initial.id || crypto.randomUUID(),
      title: title.trim(),
      cents: income ? result : -result,
      date,
    });
    if (!saved) setFailed(true);
  }

  return (
    <form className="grid min-w-0 gap-5" onSubmit={submit}>
      <div role="group" aria-label="Тип операции" className="flex rounded-full bg-background p-1">
        <button type="button" aria-pressed={!income} onClick={() => setIncome(false)}
          className="flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-full font-medium transition-colors aria-pressed:bg-[#ffc9a9] aria-pressed:text-primary-foreground">
          <ArrowUpRight className="size-4" /> Расход
        </button>
        <button type="button" aria-pressed={income} onClick={() => setIncome(true)}
          className="flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-full font-medium transition-colors aria-pressed:bg-[#9ae4cc] aria-pressed:text-primary-foreground">
          <ArrowDownLeft className="size-4" /> Доход
        </button>
      </div>
      <Amount value={amount} change={setAmount} />
      <div className="grid min-w-0 gap-2">
        <label className="grid gap-2 font-medium">
          Категория
          <Input required maxLength={80} placeholder={income ? "Например, зарплата" : "Например, продукты"}
            list="categories" value={title} onChange={event => setTitle(event.target.value)} />
        </label>
        <datalist id="categories">
          {suggestions.map(name => <option key={name} value={name} />)}
        </datalist>
        <div className="flex gap-2 overflow-x-auto py-1">
          {suggestions.slice(0, 6).map(name => (
            <button type="button" key={name} aria-pressed={title === name} onClick={() => setTitle(name)}
              className="min-h-10 max-w-56 shrink-0 truncate rounded-full bg-white/5 px-4 text-sm hover:bg-white/10 aria-pressed:bg-primary/15 aria-pressed:text-primary">
              {name}
            </button>
          ))}
        </div>
      </div>
      <Calendar value={date} onChange={setDate} />
      {failed && <p role="alert" className="text-destructive">Не удалось сохранить операцию.</p>}
      <Button type="submit" disabled={!result || !title.trim()}>Сохранить</Button>
    </form>
  );
}

export default function Finance() {
  const { records, save, error } = useTracker("finance");
  const [month, setMonth] = useState(() => dateKey(new Date()).slice(0, 7));
  const [draft, setDraft] = useState<Transaction | null>(null);
  const [deleting, setDeleting] = useState<Transaction | null>(null);
  const [deleteError, setDeleteError] = useState("");

  if (error) return <p role="alert">Не удалось прочитать операции на устройстве.</p>;
  if (!records) return null;

  const first = new Date(month + "-01T12:00:00");
  const items = records.filter(item => item.date.startsWith(month)).sort((a, b) => b.date.localeCompare(a.date));
  const { earned, spent, categories } = summarize(items);
  const byCategory = new Map(categories.map(item => [item.title, item.color]));

  function shiftMonth(delta: number) {
    setMonth(dateKey(new Date(first.getFullYear(), first.getMonth() + delta, 1)).slice(0, 7));
  }

  function create() {
    const today = dateKey(new Date());
    setDraft({ id: "", title: "", cents: 0, date: today.startsWith(month) ? today : month + "-01" });
  }

  function submit(item: Transaction) {
    const saved = save(all => draft?.id ? all.map(row => row.id === item.id ? item : row) : [item, ...all]);
    if (saved) {
      setMonth(item.date.slice(0, 7));
      setDraft(null);
    }
    return saved;
  }

  return (
    <section className="space-y-5">
      <PageHeader title="Финансы" description="Операции хранятся на этом устройстве." action="Новая операция" onCreate={create} />
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <div className="grid min-w-0 gap-5">
          <section className="relative isolate overflow-hidden rounded-3xl bg-primary p-5 text-primary-foreground sm:p-6">
            <div aria-hidden="true" className="absolute inset-0 -z-10 opacity-40"
              style={{ backgroundImage: "repeating-radial-gradient(ellipse 42% 72% at 105% -5%, transparent 0 10px, #ffffff75 11px 12px, transparent 13px 15px)", maskImage: "linear-gradient(120deg, transparent 40%, black 90%)" }} />
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-medium first-letter:uppercase" aria-live="polite">
                {first.toLocaleDateString("ru-RU", { month: "long", year: "numeric" })}
              </h2>
              <div className="flex rounded-full bg-white/35">
                <Button size="icon" variant="ghost" className="hover:bg-white/50" aria-label="Предыдущий месяц" onClick={() => shiftMonth(-1)}><ChevronLeft className="size-5" /></Button>
                <Button size="icon" variant="ghost" className="hover:bg-white/50" aria-label="Следующий месяц" onClick={() => shiftMonth(1)}><ChevronRight className="size-5" /></Button>
              </div>
            </div>
            <p className="mt-4 text-sm">Итог за месяц</p>
            <p className="mt-1 mb-6 text-4xl font-semibold tracking-tight tabular-nums [overflow-wrap:anywhere]">{money(earned - spent)}</p>
            <dl className="grid grid-cols-2 gap-3 border-t border-primary-foreground/15 pt-4">
              <div>
                <dt className="flex items-center gap-1.5 text-sm"><ArrowDownLeft className="size-6 rounded-full bg-[#a7eed5] p-1" />Доходы</dt>
                <dd className="mt-1.5 font-semibold tabular-nums [overflow-wrap:anywhere]">{money(earned)}</dd>
              </div>
              <div>
                <dt className="flex items-center gap-1.5 text-sm"><ArrowUpRight className="size-6 rounded-full bg-[#ffd2b6] p-1" />Расходы</dt>
                <dd className="mt-1.5 font-semibold tabular-nums [overflow-wrap:anywhere]">{money(spent)}</dd>
              </div>
            </dl>
          </section>
          {spent > 0 && (
            <section className="rounded-3xl bg-card p-5">
              <h2 className="text-lg font-semibold tracking-tight">Расходы по категориям</h2>
              <div className="my-5 flex h-5 gap-0.5 overflow-hidden rounded-full" aria-hidden="true">
                {categories.map(category => (
                  <span key={category.title} className="rounded-sm" style={{ flex: category.share, backgroundColor: category.color }} />
                ))}
              </div>
              <ul className="space-y-3">
                {categories.map(category => (
                  <li key={category.title} className="flex items-baseline gap-2 text-sm">
                    <span className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: category.color }} />
                    <span className="mr-auto min-w-0 break-words">{category.title}</span>
                    <span className="text-xs text-muted-foreground tabular-nums">{Math.round(category.share)}%</span>
                    <span className="font-medium tabular-nums">{money(category.cents)}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
        <section className="min-w-0">
          <h2 className="mb-3 text-xl font-semibold tracking-tight">Операции</h2>
          {!items.length ? (
            <EmptyState icon={Wallet}>
              <p>За этот месяц операций пока нет.</p>
              <Button variant="secondary" onClick={create}>Добавить операцию</Button>
            </EmptyState>
          ) : (
            <ul className="divide-y rounded-3xl bg-card px-3 sm:px-4">
              {items.map(item => {
                const Icon = categoryIcons.get(item.title) ?? (item.cents > 0 ? ArrowDownLeft : Tag);
                const color = item.cents > 0 ? "#9ae4cc" : byCategory.get(item.title);
                return (
                  <li key={item.id} className="flex items-center gap-1">
                    <button className="flex min-w-0 flex-1 items-center gap-3 rounded-xl py-4 text-left hover:text-primary" onClick={() => setDraft(item)}>
                      <span className="grid size-10 shrink-0 place-items-center rounded-2xl text-primary-foreground" style={{ backgroundColor: color }}>
                        <Icon className="size-5" />
                      </span>
                      <span className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-2">
                        <span className="min-w-0 break-words">
                          {item.title}
                          <time dateTime={item.date} className="block text-xs text-muted-foreground">
                            {new Date(item.date + "T12:00:00").toLocaleDateString("ru-RU", { day: "numeric", month: "long" })}
                          </time>
                        </span>
                        <span className={item.cents > 0 ? "font-medium text-[#9ae4cc]" : "font-medium"}>
                          {item.cents > 0 && "+"}{money(item.cents)}
                        </span>
                      </span>
                    </button>
                    <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-destructive" aria-label="Удалить операцию"
                      onClick={() => { setDeleteError(""); setDeleting(item); }}>
                      <Trash2 className="size-4" />
                    </Button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
      <EditorDialog open={!!draft} title={draft?.id ? "Изменить операцию" : "Новая операция"} description="Укажите сумму, категорию и дату." onClose={() => setDraft(null)}>
        {draft && <TransactionEditor initial={draft} records={records} onSave={submit} />}
      </EditorDialog>
      <DeleteDialog title={deleting?.title ?? null} error={deleteError} onClose={() => setDeleting(null)} onDelete={() => {
        if (save(all => all.filter(item => item.id !== deleting?.id))) setDeleting(null);
        else setDeleteError("Не удалось удалить операцию.");
      }} />
    </section>
  );
}
