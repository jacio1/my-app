import { useCallback, useSyncExternalStore } from "react";
import { z } from "zod";
import { isCalendarDate } from "@/lib/local-data";
import { useCloud } from "@/components/cloud-provider";

const base = z.object({ id: z.string().min(1), title: z.string().min(1) });
const date = z.string().refine(isCalendarDate);
const schemas = {
  habits: base.extend({ days: z.array(date), icon: z.string().optional() }).array(),
  finance: base.extend({ date, cents: z.number().int().safe() }).array(),
};

type Tracker = keyof typeof schemas;
export type TrackerRow<K extends Tracker> = z.infer<typeof schemas[K]>[number];

function subscribe(refresh: () => void) {
  window.addEventListener("storage", refresh);
  window.addEventListener("tracker-change", refresh);
  return () => {
    window.removeEventListener("storage", refresh);
    window.removeEventListener("tracker-change", refresh);
  };
}

export function useTracker<K extends Tracker>(name: K) {
  const { user, status } = useCloud();
  const key = "diary:" + name + ":" + (user?.uid ?? "guest");
  const read = useCallback(() => {
    try {
      return localStorage.getItem(key) ?? "[]";
    } catch {
      return "";
    }
  }, [key]);
  const raw = useSyncExternalStore(subscribe, read, () => null);

  function decode(value: string) {
    return schemas[name].parse(JSON.parse(value)) as TrackerRow<K>[];
  }

  function save(update: (records: TrackerRow<K>[]) => TrackerRow<K>[]) {
    try {
      const current = decode(read());
      localStorage.setItem(key, JSON.stringify(update(current)));
      window.dispatchEvent(new Event("tracker-change"));
      return true;
    } catch {
      return false;
    }
  }

  if (raw === null || status === "loading" || status === "connecting") return { records: null, save };
  try {
    return { records: decode(raw), save };
  } catch {
    return { records: null, save, error: true };
  }
}
