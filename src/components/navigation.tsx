"use client";

import { Menu } from "@base-ui/react/menu";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, CalendarDays, Check, Ellipsis, Home, ListTodo, NotebookPen, Target, UserCircle } from "lucide-react";
import { cn } from "@/lib/utils";

const items = [
  { href: "/", label: "Главная", icon: Home, mobile: true },
  { href: "/tasks", label: "Задачи", icon: ListTodo, mobile: true },
  { href: "/notes", label: "Заметки", icon: NotebookPen },
  { href: "/diary", label: "Дневник", icon: BookOpen, mobile: true },
  { href: "/plans", label: "Планы", icon: CalendarDays },
  { href: "/goals", label: "Цели", icon: Target },
  { href: "/profile", label: "Профиль", icon: UserCircle },
];

const primaryItems = items.filter((item) => item.mobile);
const moreItems = items.filter((item) => !item.mobile);

const mobileTab = "flex min-w-0 flex-col items-center justify-center gap-1 rounded-full px-1 py-2 text-[11px] font-medium leading-none text-muted-foreground outline-offset-2 transition-colors hover:bg-white/8 focus-visible:outline-2 focus-visible:outline-primary motion-reduce:transition-none aria-[current=page]:bg-primary/15 aria-[current=page]:text-primary";

export function Navigation({ mobile = false }: { mobile?: boolean }) {
  const pathname = usePathname();

  if (mobile) {
    return (
      <nav aria-label="Разделы" className="mobile-island fixed inset-x-0 z-30 mx-auto grid max-w-96 grid-cols-4 rounded-full p-1.5 md:hidden">
        {primaryItems.map(({ href, label, icon: Icon }) => (
          <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined} className={mobileTab}>
            <Icon aria-hidden="true" className="size-5" />
            {label}
          </Link>
        ))}
        <Menu.Root key={pathname} modal={false}>
          <Menu.Trigger className={cn(
            mobileTab,
            "aria-expanded:bg-primary/15 aria-expanded:text-primary",
            moreItems.some(({ href }) => href === pathname) && "bg-primary/15 text-primary",
          )}>
            <Ellipsis aria-hidden="true" className="size-5" />
            Ещё
          </Menu.Trigger>
          <Menu.Portal>
            <Menu.Positioner side="top" align="end" sideOffset={18} collisionPadding={16} className="z-40 md:hidden">
              <Menu.Popup className="glass-panel w-56 max-h-(--available-height) overflow-y-auto rounded-3xl p-1.5 outline-none motion-safe:data-open:animate-in motion-safe:data-open:fade-in-0 motion-safe:data-open:slide-in-from-bottom-1">
                {moreItems.map(({ href, label, icon: Icon }) => (
                  <Menu.LinkItem
                    closeOnClick
                    key={href}
                    render={<Link href={href} />}
                    aria-current={pathname === href ? "page" : undefined}
                    className="flex min-h-11 items-center gap-3 rounded-2xl px-3 text-sm text-foreground outline-none data-highlighted:bg-white/10 aria-[current=page]:text-primary"
                  >
                    <Icon aria-hidden="true" className="size-[18px]" />
                    {label}
                    {pathname === href && <Check aria-hidden="true" className="ml-auto size-4" />}
                  </Menu.LinkItem>
                ))}
              </Menu.Popup>
            </Menu.Positioner>
          </Menu.Portal>
        </Menu.Root>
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
