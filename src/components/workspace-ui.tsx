"use client";

import type { ReactNode } from "react";
import { ChevronDown, Inbox, Plus, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";

type PageHeaderProps = {
  title: string;
  description?: string;
  action?: string;
  onCreate?: () => void;
};

export function PageHeader({ title, description, action, onCreate }: PageHeaderProps) {
  return (
    <header className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <h1 className="text-[30px] leading-[1.14] font-semibold tracking-[-0.025em] text-balance sm:text-4xl">{title}</h1>
        {description && <p className="mt-1.5 max-w-prose text-sm leading-relaxed text-pretty text-muted-foreground">{description}</p>}
      </div>
      {action && (
        <Button aria-label={action} onClick={onCreate} className="max-sm:size-12 max-sm:px-0">
          <Plus className="size-5 max-sm:size-6" /><span className="max-sm:hidden">{action}</span>
        </Button>
      )}
    </header>
  );
}

export function SettingsSection({ title, icon: Icon, color, children }: {
  title: string; icon: LucideIcon; color: string; children: ReactNode;
}) {
  return (
    <details className="group/settings rounded-3xl bg-card">
      <summary className="flex min-h-[76px] cursor-pointer list-none items-center gap-3 rounded-3xl px-4 py-3 font-medium hover:bg-white/4 [&::-webkit-details-marker]:hidden">
        <span className="grid size-11 shrink-0 place-items-center rounded-2xl text-primary-foreground" style={{ backgroundColor: color }}>
          <Icon className="size-[22px]" aria-hidden />
        </span>
        {title}
        <ChevronDown aria-hidden className="ml-auto size-5 shrink-0 text-muted-foreground transition-transform group-open/settings:rotate-180" />
      </summary>
      <div className="space-y-4 px-5 pt-1 pb-5 text-sm leading-relaxed">{children}</div>
    </details>
  );
}

export function EmptyState({ children, icon: Icon = Inbox }: { children: ReactNode; icon?: LucideIcon }) {
  return (
    <div role="status" className="grid justify-items-center gap-5 rounded-3xl bg-card/80 px-5 py-12 text-center text-[15px] leading-relaxed text-pretty text-muted-foreground sm:py-16">
      <span aria-hidden className="relative isolate grid size-16 place-items-center rounded-[22px] bg-primary text-primary-foreground before:absolute before:inset-0 before:-z-10 before:-rotate-12 before:rounded-[22px] before:bg-primary/25">
        <Icon className="size-8" strokeWidth={1.7} />
      </span>
      <div className="max-w-sm">{children}</div>
    </div>
  );
}

type EditorDialogProps = {
  open: boolean;
  title: string;
  description: string;
  onClose: () => void;
  children: ReactNode;
};

// iOS shrinks the visual viewport when the keyboard opens, leaving 100dvh unchanged.
function fitMobileEditor(dialog: HTMLDivElement | null) {
  const viewport = window.visualViewport;
  if (!dialog || !viewport || !window.matchMedia("(pointer: coarse)").matches) return;

  const fit = (event?: Event) => {
    const narrow = window.matchMedia("(width < 40rem)").matches;
    const anchor = narrow ? viewport.height : viewport.height / 2;
    dialog.style.transitionProperty = "opacity, transform";
    dialog.style.maxHeight = `calc(${viewport.height}px - env(safe-area-inset-top) - 1rem)`;
    dialog.style.top = `${viewport.offsetTop + anchor}px`;
    dialog.style.bottom = "auto";
    dialog.style.translate = narrow ? "-50% -100%" : "-50% -50%";
    const active = document.activeElement;
    if (event?.type === "resize" && active && active !== dialog && dialog.contains(active)) {
      active.scrollIntoView({ block: "nearest" });
    }
  };
  fit();
  viewport.addEventListener("resize", fit);
  viewport.addEventListener("scroll", fit);
  return () => {
    viewport.removeEventListener("resize", fit);
    viewport.removeEventListener("scroll", fit);
  };
}

export function EditorDialog({ open, title, description, onClose, children }: EditorDialogProps) {
  return (
    <Dialog open={open} onOpenChange={value => { if (!value) onClose(); }}>
      <DialogContent ref={fitMobileEditor} className="grid-cols-[minmax(0,1fr)] gap-5 overscroll-contain rounded-3xl bg-card px-5 pt-6 shadow-2xl max-sm:top-auto max-sm:bottom-0 max-sm:max-h-[calc(100dvh-env(safe-area-inset-top)-1rem)] max-sm:max-w-full max-sm:translate-y-0 max-sm:rounded-b-none max-sm:pb-[calc(1.25rem+env(safe-area-inset-bottom))] sm:p-7">
        <DialogHeader className="gap-1.5">
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription className={description ? "pr-6" : "sr-only"}>{description}</DialogDescription>
        </DialogHeader>
        {children}
      </DialogContent>
    </Dialog>
  );
}

type DeleteDialogProps = {
  title: string | null;
  onClose: () => void;
  onDelete: () => void;
  error?: string;
};

export function DeleteDialog({ title, onClose, onDelete, error }: DeleteDialogProps) {
  return (
    <EditorDialog open={title !== null} title="Удалить запись?" description={`«${title ?? ""}» будет удалена. Это действие нельзя отменить.`} onClose={onClose}>
      {error && <p role="alert" className="text-destructive">{error}</p>}
      <DialogFooter>
        <Button variant="outline" onClick={onClose}>Отмена</Button>
        <Button variant="destructive" onClick={onDelete}>Удалить</Button>
      </DialogFooter>
    </EditorDialog>
  );
}
