import { useLocalData } from "@/hooks/use-local-data";
import type { Entry } from "@/lib/local-data";
import { detect, parse, toggleLine } from "@/lib/plan-items";

export function PlanChecklist({ plan }: { plan: Entry }) {
  const { commit } = useLocalData();
  const format = detect(plan.text);
  if (format === "Текст") {
    return <p className="leading-relaxed break-words whitespace-pre-wrap text-muted-foreground">{plan.text}</p>;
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
          <label className="flex min-h-12 cursor-pointer items-center gap-3 py-2">
            <span className="text-sm text-primary tabular-nums">
              {format === "По времени" ? row.time : (index + 1) + "."}
            </span>
            <span className={row.completed ? "min-w-0 flex-1 break-words text-muted-foreground line-through" : "min-w-0 flex-1 break-words"}>
              {row.body}
            </span>
            <input type="checkbox" className="size-5 shrink-0 cursor-pointer accent-primary"
              checked={row.completed} onChange={() => toggle(index)} />
          </label>
        </li>
      ))}
    </ol>
  );
}
