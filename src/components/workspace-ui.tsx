"use client";

import type { ReactNode } from "react";
import { Plus, Inbox } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export function PageHeader({ title, description, action, onCreate }: { title: string; description: string; action?: string; onCreate?: () => void }) {
  return (
    <header className="grid grid-cols-[1fr_auto] items-center gap-x-2 gap-y-2 pt-2">
      <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1>
      {action && (
        <Button aria-label={action} onClick={onCreate} className="h-11 max-sm:size-11 max-sm:px-0">
          <Plus className="size-5" /><span className="max-sm:hidden">{action}</span>
        </Button>
      )}
      <p className="col-span-2 max-w-prose text-sm text-muted-foreground">{description}</p>
    </header>
  );
}

export function EmptyState({ children }: { children: ReactNode }) {
  return <div role="status" className="grid justify-items-center gap-3 rounded-3xl bg-card px-6 py-14 text-center text-sm text-muted-foreground"><Inbox className="size-14 rounded-2xl bg-primary/10 p-3 text-primary" />{children}</div>;
}

export function EditorDialog({ open, title, description, onClose, children }: { open: boolean; title: string; description: string; onClose: () => void; children: ReactNode }) {
  return <Dialog open={open} onOpenChange={(value) => { if (!value) onClose(); }}><DialogContent className="rounded-3xl bg-card max-sm:top-auto max-sm:bottom-0 max-sm:max-w-full max-sm:translate-y-0 max-sm:rounded-b-none max-sm:pb-[calc(1.5rem+env(safe-area-inset-bottom))]"><DialogHeader><DialogTitle>{title}</DialogTitle><DialogDescription>{description}</DialogDescription></DialogHeader>{children}</DialogContent></Dialog>;
}

export function DeleteDialog({ title, onClose, onDelete, error }: { title: string | null; onClose: () => void; onDelete: () => void; error?: string }) {
  return <EditorDialog open={title !== null} title="Удалить запись?" description={`«${title ?? ""}» будет удалена. Это действие нельзя отменить.`} onClose={onClose}>{error && <p role="alert" className="text-destructive">{error}</p>}<DialogFooter><Button variant="outline" onClick={onClose}>Отмена</Button><Button variant="destructive" onClick={onDelete}>Удалить</Button></DialogFooter></EditorDialog>;
}
