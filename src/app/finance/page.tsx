"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, Pencil, Trash2 } from "lucide-react";
import { Calendar, dateKey } from "@/components/calendar";
import { Amount, calculate } from "@/components/amount";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DeleteDialog, EditorDialog, EmptyState, PageHeader } from "@/components/workspace-ui";
import { useTracker, type TrackerRow } from "@/hooks/use-tracker";

type Transaction = TrackerRow<"finance">;
const money = (cents: number) => (cents / 100).toLocaleString("ru-RU", { style: "currency", currency: "RUB" });

export default function Finance() {
  const { records, save, error } = useTracker("finance");
  const [month, setMonth] = useState(() => dateKey(new Date()).slice(0, 7));
  const [draft, setDraft] = useState<Transaction | null>(null);
  const [amount, setAmount] = useState("");
  const [income, setIncome] = useState(false);
  const [deleting, setDeleting] = useState<Transaction | null>(null);
  const [failure, setFailure] = useState("");
  if (error) return <p role="alert">Не удалось прочитать операции на устройстве.</p>;
  if (!records) return null;
  const first = new Date(month + "-01T12:00:00");
  const items = records.filter(item => item.date.startsWith(month)).sort((a,b) => b.date.localeCompare(a.date));
  const categories = new Map<string, number>();
  let earned = 0;
  let spent = 0;
  for (const item of items) {
    if (item.cents > 0) earned += item.cents;
    else {
      spent -= item.cents;
      categories.set(item.title, (categories.get(item.title) ?? 0) - item.cents);
    }
  }
  const result = calculate(amount);

  function edit(item?: Transaction) {
    const today = dateKey(new Date());
    setDraft(item ?? { id: "", title: "", cents: 0, date: today.startsWith(month) ? today : month + "-01" });
    setAmount(item ? String(Math.abs(item.cents) / 100).replace(".", ",") : "");
    setIncome(!!item && item.cents > 0);
    setFailure("");
  }

  return (
    <section className="space-y-5">
      <PageHeader title="Финансы" description="Доходы и расходы на этом устройстве · ₽" action="Новая операция" onCreate={() => edit()} />
      <div className="flex items-center justify-between">
        <Button size="icon" variant="ghost" aria-label="Предыдущий месяц" onClick={() => setMonth(dateKey(new Date(first.getFullYear(), first.getMonth()-1, 1)).slice(0,7))}><ChevronLeft /></Button>
        <h2 className="font-semibold first-letter:uppercase">{first.toLocaleDateString("ru-RU", { month: "long", year: "numeric" })}</h2>
        <Button size="icon" variant="ghost" aria-label="Следующий месяц" onClick={() => setMonth(dateKey(new Date(first.getFullYear(), first.getMonth()+1, 1)).slice(0,7))}><ChevronRight /></Button>
      </div>
      <section className="rounded-3xl bg-linear-to-br from-primary to-[#799edb] p-5 text-primary-foreground">
        <h2 className="text-sm">Итог за месяц</h2>
        <p className="my-3 text-3xl font-semibold tracking-tight break-words">{money(earned-spent)}</p>
        <div className="flex flex-wrap gap-x-10 gap-y-2 border-t border-black/15 pt-3">
          <div>Доходы<p className="font-semibold">{money(earned)}</p></div>
          <div>Расходы<p className="font-semibold">{money(spent)}</p></div>
        </div>
      </section>
      {spent > 0 && <section className="space-y-4 rounded-3xl bg-card p-5">
        <h2 className="text-lg font-semibold">Расходы по категориям</h2>
        {[...categories].sort((a,b) => b[1]-a[1]).map(([category, cents]) => (
          <div key={category}>
            <div className="mb-2 flex flex-wrap justify-between gap-2 text-sm"><span className="break-all">{category}</span><span>{money(cents)}</span></div>
            <div className="h-2 rounded-full bg-white/10"><div className="h-full rounded-full bg-primary" style={{ width: cents / spent * 100 + "%" }} /></div>
          </div>
        ))}
      </section>}
      <h2 className="text-xl font-semibold">Операции</h2>
      {!items.length && <EmptyState>За этот месяц операций пока нет.</EmptyState>}
      <div className="divide-y rounded-3xl bg-card px-3">
        {items.map(item => (
          <div key={item.id} className="flex items-center gap-1 py-3">
            <button className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-2 text-left" onClick={() => edit(item)}>
              <span className="break-all">{item.title}<small className="block text-muted-foreground">{item.date.split("-").reverse().join(".")}</small></span>
              <span className={item.cents > 0 ? "text-primary" : ""}>{item.cents > 0 && "+"}{money(item.cents)}</span>
              <Pencil className="size-4 text-muted-foreground" />
            </button>
            <Button variant="ghost" size="icon" aria-label="Удалить операцию" onClick={() => setDeleting(item)}><Trash2 /></Button>
          </div>
        ))}
      </div>
      <EditorDialog open={!!draft} title={draft?.id ? "Изменить операцию" : "Новая операция"} description="Введите сумму или вычислите её на калькуляторе." onClose={() => setDraft(null)}>
        {draft && <form className="grid gap-4" onSubmit={event => {
          event.preventDefault();
          if (!result || !draft.title.trim()) return;
          const item = { ...draft, title: draft.title.trim(), id: draft.id || crypto.randomUUID(), cents: income ? result : -result };
          if (!save(all => draft.id ? all.map(row => row.id === item.id ? item : row) : [item, ...all])) {
            setFailure("Не удалось сохранить операцию.");
            return;
          }
          setMonth(item.date.slice(0,7));
          setDraft(null);
        }}>
          <div className="flex rounded-full bg-background p-1">
            {["Расход", "Доход"].map((label, index) => <button key={label} type="button" aria-pressed={income === Boolean(index)} onClick={() => setIncome(Boolean(index))}
              className="min-h-10 flex-1 rounded-full aria-pressed:bg-primary aria-pressed:text-primary-foreground">{label}</button>)}
          </div>
          <Amount value={amount} change={setAmount} />
          <Input required maxLength={80} aria-label="Категория" placeholder="Категория" list="categories" value={draft.title} onChange={event => setDraft({ ...draft, title: event.target.value })} />
          <datalist id="categories">
            {[...new Set([...(income ? ["Зарплата","Подарки"] : ["Продукты","Транспорт","Дом","Досуг"]), ...records.filter(row => (row.cents > 0) === income).map(row => row.title)])].map(title => <option key={title} value={title} />)}
          </datalist>
          <Calendar value={draft.date} onChange={date => setDraft({ ...draft, date })} />
          {failure && <p role="alert">{failure}</p>}
          <Button type="submit" disabled={!result || !draft.title.trim()}>Сохранить</Button>
        </form>}
      </EditorDialog>
      <DeleteDialog title={deleting?.title ?? null} error={failure} onClose={() => setDeleting(null)} onDelete={() => {
        if (save(all => all.filter(item => item.id !== deleting?.id))) setDeleting(null);
        else setFailure("Не удалось удалить операцию.");
      }} />
    </section>
  );
}
