"use client";

import { useState } from "react";
import { Dialog } from "@base-ui/react/dialog";
import { useIsMobile } from "@/hooks/use-mobile";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, CalendarDays, CalendarCheck, Wallet, Check, ChevronRight, Ellipsis, Home, ListTodo, NotebookPen, Target, UserCircle } from "lucide-react";
import { cn } from "@/lib/utils";

const items = [
  { href: "/", label: "Главная", icon: Home, mobile: true },
  { href: "/tasks", label: "Задачи", icon: ListTodo, mobile: true },
  { href: "/notes", label: "Заметки", icon: NotebookPen },
  { href: "/diary", label: "Дневник", icon: BookOpen, mobile: true },
  { href: "/plans", label: "Планы", icon: CalendarDays },
  { href: "/goals", label: "Цели", icon: Target },
  { href: "/habits", label: "Привычки", icon: CalendarCheck },
  { href: "/finance", label: "Финансы", icon: Wallet },
  { href: "/profile", label: "Профиль", icon: UserCircle },
];

const primaryItems = items.filter((item) => item.mobile);
const moreItems = items.filter((item) => !item.mobile);

const mobileTab = "flex min-w-0 flex-col items-center justify-center min-h-11 gap-0.5 rounded-full px-1 py-1 text-[11px] font-medium leading-none text-muted-foreground outline-offset-2 transition-colors hover:bg-white/8 focus-visible:outline-2 focus-visible:outline-primary motion-reduce:transition-none aria-[current=page]:bg-primary/15 aria-[current=page]:text-primary";

export function Navigation({ mobile = false }: { mobile?: boolean }) {
  const pathname = usePathname();

  const [open, setOpen] = useState(false);
  const narrow = useIsMobile();
  if (mobile && !narrow) return null;

  if (mobile) {
    return (
      <nav aria-label="Разделы" className="mobile-island fixed inset-x-0 z-30 mx-auto grid max-w-96 grid-cols-4 rounded-full p-1 md:hidden">
        {primaryItems.map(({ href, label, icon: Icon }) => (
          <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined} className={mobileTab}>
            <Icon aria-hidden="true" className="size-5" />
            {label}
          </Link>
        ))}
        <Dialog.Root open={open} onOpenChange={setOpen}>
          <Dialog.Trigger className={cn(
            mobileTab,
            "aria-expanded:bg-primary/15 aria-expanded:text-primary",
            moreItems.some(({ href }) => href === pathname) && "bg-primary/15 text-primary",
          )}>
            <Ellipsis aria-hidden="true" className="size-5" />
            Ещё
          </Dialog.Trigger>
          <Dialog.Portal>
            <Dialog.Popup className="workspace fixed inset-0 z-50 overflow-y-auto px-5 pt-[calc(1.5rem+env(safe-area-inset-top))] pb-[calc(6rem+env(safe-area-inset-bottom))] outline-none motion-safe:transition-transform motion-safe:duration-300 ease-out data-starting-style:translate-x-full data-ending-style:translate-x-full">
              <Dialog.Title className="sr-only">Ещё</Dialog.Title>
              <nav aria-label="Разделы" className="mobile-island fixed inset-x-0 z-30 mx-auto grid max-w-96 grid-cols-4 rounded-full p-1">
                {primaryItems.map(({ href, label, icon: Icon }) => (
                  <Link key={href} href={href} onClick={() => setOpen(false)} className={mobileTab}>
                    <Icon className="size-5" />{label}
                  </Link>
                ))}
                <Dialog.Close className={cn(mobileTab, "bg-primary/15 text-primary")}>
                  <Ellipsis className="size-5" />Ещё
                </Dialog.Close>
              </nav>
              <div className="divide-y rounded-3xl border bg-card px-4">
                {moreItems.map(({ href, label, icon: Icon }) => (
                  <Link
                    key={href}
                    href={href}
                    onNavigate={() => setOpen(false)}
                    aria-current={pathname === href ? "page" : undefined}
                    className="flex items-center gap-4 py-4 font-medium aria-[current=page]:text-primary"
                  >
                    <span className="grid size-11 place-items-center rounded-2xl bg-primary/10 text-primary"><Icon className="size-5" /></span>
                    {label}
                    {pathname === href ? <Check className="ml-auto size-5" /> : <ChevronRight className="ml-auto size-5 text-muted-foreground" />}
                  </Link>
                ))}
              </div>
            </Dialog.Popup>
          </Dialog.Portal>
        </Dialog.Root>
      </nav>
    );
  }

  return (
    <nav aria-label="Разделы" className="glass-panel my-4 ml-4 hidden w-56 shrink-0 flex-col overflow-y-auto rounded-3xl p-3 md:flex lg:w-60">
      <Link href="/" className="mb-5 flex items-center gap-3 rounded-2xl px-2 py-2 text-lg font-semibold tracking-tight focus-visible:outline-2 focus-visible:outline-primary">
        <span className="grid size-9 place-items-center rounded-xl bg-primary/15 text-primary">
          <BookOpen aria-hidden="true" className="size-[18px]" />
        </span>
        Мой дневник
      </Link>
      <ul className="space-y-1">
        {items.map(({ href, label, icon: Icon }) => (
          <li key={href}>
            <Link href={href} aria-current={pathname === href ? "page" : undefined} className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-white/8 hover:text-foreground focus-visible:outline-2 focus-visible:outline-primary motion-reduce:transition-none aria-[current=page]:bg-primary/15 aria-[current=page]:text-primary">
              <Icon aria-hidden="true" className="size-[18px]" />
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
