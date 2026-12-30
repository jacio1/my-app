"use client";

import { useState } from "react";
import { Dialog } from "@base-ui/react/dialog";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowUpRight, BookHeart, BookOpen, Calendar, CalendarDays, Check, Ellipsis,
  Home, ListTodo, NotebookPen, Sprout, Target, UserRound, Wallet,
} from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";
import { useLocalData } from "@/hooks/use-local-data";
import { useTracker } from "@/hooks/use-tracker";
import { dateKey } from "@/components/calendar";
import { cn } from "@/lib/utils";

const items = [
  { href: "/", label: "Главная", icon: Home, mobile: true, color: "#aecfff" },
  { href: null, label: "Календарь", icon: Calendar, mobile: true, color: "#ffdaa3" },
  { href: "/tasks", label: "Задачи", icon: ListTodo, mobile: true, color: "#a2e8cc" },
  { href: "/diary", label: "Дневник", icon: BookOpen, mobile: true, color: "#d1baff" },
  { href: "/habits", label: "Привычки", icon: Sprout, color: "#b2e8cc" },
  { href: "/plans", label: "Планы", icon: CalendarDays, color: "#aecfff" },
  { href: "/notes", label: "Заметки", icon: NotebookPen, color: "#ffdaa3" },
  { href: "/goals", label: "Цели", icon: Target, color: "#f6bad6" },
  { href: "/finance", label: "Финансы", icon: Wallet, color: "#d1baff" },
  { href: "/profile", label: "Профиль", icon: UserRound, color: "#ffcfb0" },
];

const primaryItems = items.filter(item => item.mobile);
const moreItems = items.filter(item => item.href !== null).filter(item => !item.mobile);
const island = "mobile-island fixed inset-x-0 z-30 mx-auto grid max-w-96 grid-cols-5 rounded-full p-1 md:hidden";
const tab = "flex min-h-11 min-w-0 flex-col items-center justify-center gap-1 rounded-full text-[11px] leading-none font-medium text-muted-foreground transition-colors hover:bg-white/8 focus-visible:outline-2 focus-visible:outline-primary";
const active = "bg-primary/20 text-primary hover:bg-primary/25";

function MoreLinks({ pathname, close }: { pathname: string; close: () => void }) {
  const { snapshot } = useLocalData();
  const { records: habits } = useTracker("habits");
  const { records: transactions } = useTracker("finance");
  const today = dateKey(new Date());
  const month = today.slice(0, 7);
  const captions: Record<string, string> = {
    "/habits": habits?.length ? `Сегодня · ${habits.filter(habit => habit.days.includes(today)).length} из ${habits.length}` : "Трекер на неделю",
    "/plans": snapshot?.plans.length ? `На сегодня · ${snapshot.plans.filter(plan => plan.date === today).length}` : "Расписание и списки",
    "/notes": snapshot?.notes.length ? `Всего · ${snapshot.notes.length}` : "Идеи и мысли",
    "/goals": snapshot?.goals.length ? `Готово · ${snapshot.goals.filter(goal => goal.completed).length} из ${snapshot.goals.length}` : "Личные цели",
    "/finance": transactions?.length ? `Операций за месяц · ${transactions.filter(item => item.date.startsWith(month)).length}` : "Доходы и расходы",
    "/profile": "Аккаунт и настройки",
  };
  return (
    <div className="mx-auto grid max-w-lg grid-cols-2 gap-3">
      {moreItems.map(({ href, label, icon: Icon, color }) => (
        <Link key={href} href={href} onNavigate={close} aria-label={label} aria-current={pathname === href ? "page" : undefined}
          className="flex min-h-[clamp(8rem,21dvh,11.5rem)] flex-col justify-between gap-3 rounded-3xl bg-card p-4 transition-colors hover:bg-accent aria-[current=page]:ring-2 aria-[current=page]:ring-primary active:bg-accent">
          <span className="flex items-start justify-between">
            <span className="grid size-12 place-items-center rounded-2xl text-primary-foreground" style={{ backgroundColor: color }}>
              <Icon aria-hidden className="size-6" strokeWidth={1.8} />
            </span>
            {pathname === href ? <Check className="size-5 text-primary" /> : <ArrowUpRight className="size-5 text-muted-foreground" />}
          </span>
          <span className="grid gap-1">
            <span className="text-lg font-semibold tracking-tight">{label}</span>
            <span className="text-xs leading-snug text-pretty text-muted-foreground">{captions[href]}</span>
          </span>
        </Link>
      ))}
    </div>
  );
}

function MobileNavigation({ pathname }: { pathname: string }) {
  const [open, setOpen] = useState(false);
  const primaryLinks = primaryItems.map(({ href, label, icon: Icon }) => href === null ? (
    <button key={label} disabled title="Скоро" className={cn(tab, "opacity-70 hover:bg-transparent max-[360px]:text-[10px]")}>
      <Icon aria-hidden className="size-[21px]" strokeWidth={1.85} />
      {label}
    </button>
  ) : (
    <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined}
      onNavigate={() => setOpen(false)} className={cn(tab, !open && pathname === href && active)}>
      <Icon aria-hidden className="size-[21px]" strokeWidth={1.85} />
      {label}
    </Link>
  ));

  return (
    <nav aria-label="Разделы" className={island}>
      {primaryLinks}
      <Dialog.Root open={open} onOpenChange={setOpen}>
        <Dialog.Trigger className={cn(tab, (open || moreItems.some(item => item.href === pathname)) && active)}>
          <Ellipsis aria-hidden className="size-[21px]" />Ещё
        </Dialog.Trigger>
        <Dialog.Portal>
          <Dialog.Popup className="workspace fixed inset-0 z-50 overflow-y-auto overscroll-contain px-4 pt-[calc(1.5rem+env(safe-area-inset-top))] pb-[calc(6rem+env(safe-area-inset-bottom))] outline-none transition-transform duration-300 ease-out data-starting-style:translate-x-full data-ending-style:translate-x-full">
            <Dialog.Title className="sr-only">Ещё</Dialog.Title>
            <MoreLinks pathname={pathname} close={() => setOpen(false)} />
            <nav aria-label="Разделы" className={island}>
              {primaryLinks}
              <Dialog.Close className={cn(tab, active)}>
                <Ellipsis className="size-[21px]" />Ещё
              </Dialog.Close>
            </nav>
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    </nav>
  );
}

export function Navigation({ mobile = false }: { mobile?: boolean }) {
  const pathname = usePathname();
  const narrow = useIsMobile();
  if (mobile) return narrow ? <MobileNavigation pathname={pathname} /> : null;

  return (
    <nav aria-label="Разделы" className="my-5 ml-5 hidden w-52 shrink-0 flex-col overflow-y-auto rounded-[30px] border bg-card/80 p-3 md:flex lg:w-60">
      <Link href="/" className="mb-5 flex items-center gap-3 rounded-2xl px-2 py-2 text-lg font-semibold tracking-tight">
        <span className="grid size-10 place-items-center rounded-[15px] bg-primary text-primary-foreground">
          <BookHeart aria-hidden className="size-5" />
        </span>
        Мой дневник
      </Link>
      <ul className="flex flex-1 flex-col gap-1">
        {items.map(({ href, label, icon: Icon, color }) => href === null ? (
          <li key={label}>
            <button disabled title="Скоро" className="flex min-h-12 items-center gap-3 px-3 text-[15px] font-medium text-muted-foreground">
              <Icon aria-hidden className="size-5" color={color} strokeWidth={1.8} />
              {label}
            </button>
          </li>
        ) : (
          <li key={href} className={href === "/profile" ? "mt-auto border-t pt-3" : ""}>
            <Link href={href} aria-current={pathname === href ? "page" : undefined}
              className="flex min-h-12 items-center gap-3 rounded-2xl px-3 text-[15px] font-medium text-foreground/85 transition-colors hover:bg-white/6 aria-[current=page]:bg-primary/15 aria-[current=page]:text-primary">
              <Icon aria-hidden className="size-5" color={color} strokeWidth={1.8} />
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
