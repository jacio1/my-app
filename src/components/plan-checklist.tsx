import { Check } from "lucide-react";
import { useLocalData } from "@/hooks/use-local-data";
import type { Entry } from "@/lib/local-data";
import { detect, parse, toggleLine } from "@/lib/plan-items";
import { cn } from "@/lib/utils";

export function PlanChecklist({ plan }: { plan: Entry }) {
  const { commit } = useLocalData();
  const format = detect(plan.text);
  if (format === "Текст") {
    return <p className="max-w-prose text-[15px] leading-relaxed whitespace-pre-wrap text-foreground/85 [overflow-wrap:anywhere]">{plan.text}</p>;
  }

  function toggle(index: number) {
    commit(current => ({
      ...current,
      plans: current.plans.map(item => {
        if (item.id !== plan.id || item.text !== plan.text) return item;
        const lines = item.text.split("\n");
        lines[index] = toggleLine(lines[index]);
        return { ...item, text: lines.join("\n"), updatedAt: new Date().toISOString() };
      }),
    }));
  }

  return (
    <ol className="divide-y divide-border/60">
      {parse(plan.text, format).map((row, index) => (
        <li key={index}>
          <label className="flex min-h-14 cursor-pointer items-center gap-3 py-2">
            <span className={cn(
              "rounded-full text-center text-sm font-medium tabular-nums",
              format === "По времени" ? "bg-primary/10 px-2.5 py-1 text-primary" : "min-w-6 text-muted-foreground",
            )}>
              {format === "По времени" ? row.time : (index + 1) + "."}
            </span>
            <span className={cn("min-w-0 flex-1 text-[15px] [overflow-wrap:anywhere]", row.completed && "text-muted-foreground line-through")}>
              {row.body}
            </span>
            <span className="relative grid size-6 shrink-0 place-items-center">
              <input type="checkbox" checked={row.completed} onChange={() => toggle(index)}
                className="absolute inset-0 size-full cursor-pointer appearance-none rounded-full border-2 border-primary/50 transition-colors checked:border-primary checked:bg-primary focus-visible:ring-2 focus-visible:ring-primary" />
              {row.completed && <Check aria-hidden className="pointer-events-none relative size-4 text-primary-foreground" strokeWidth={3} />}
            </span>
          </label>
        </li>
      ))}
    </ol>
  );
}
