"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Cloud, CloudOff, CloudCheck, LoaderCircle, UserRound } from "lucide-react";
import { useCloud } from "@/components/cloud-provider";

const labels = {
  loading: "Загружаем данные…", local: "Локальный режим", connecting: "Подключаемся к облаку…",
  synced: "Синхронизировано", pending: "Отправляем изменения…", offline: "Нет связи с облаком", error: "Синхронизация остановлена",
};

export function ProfileShortcut() {
  const { user, status } = useCloud();
  const firstLetter = user?.displayName?.trim().charAt(0) || user?.email?.charAt(0);
  return (
    <Link href="/profile" title={labels[status]} aria-label={`Открыть профиль · ${labels[status]}`}
      className="relative grid size-12 shrink-0 place-items-center rounded-full bg-[#ffcfb0] text-xl font-semibold text-primary-foreground uppercase transition-transform active:scale-95">
      {firstLetter || <UserRound className="size-6" />}
      <span className="absolute -right-1 -bottom-0.5 grid size-[22px] place-items-center rounded-full bg-background text-primary">
        {status === "synced" ? <CloudCheck className="size-4 text-[#99e2be]" /> :
          ["loading", "connecting", "pending"].includes(status) ? <LoaderCircle className="size-3.5 animate-spin" /> : <CloudOff className="size-3.5" />}
      </span>
    </Link>
  );
}

export function SyncStatus() {
  const { status, error } = useCloud();
  const path = usePathname();
  const busy = ["loading", "connecting", "pending"].includes(status);
  const localTracker = path === "/habits" || path === "/finance";
  const showBar = path === "/profile" || busy || status === "error" || status === "offline";
  if ((!showBar || localTracker) && !error) return null;
  const Icon = busy ? LoaderCircle : status === "synced" ? Cloud : CloudOff;
  return (
    <div className="mb-4 space-y-2 text-sm text-muted-foreground">
      {showBar && !localTracker && (
        <Link href="/profile" className="inline-flex items-center gap-2 py-1 hover:text-foreground">
          <Icon className={busy ? "size-4 animate-spin" : "size-4"} />
          <span role="status">{labels[status]}</span>
        </Link>
      )}
      {error && <p role="alert" className="text-destructive">{error}</p>}
    </div>
  );
}
