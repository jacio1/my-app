"use client";

import { useRef, useState, type ChangeEvent } from "react";
import { Overview } from "@/components/overview";
import { EditorDialog } from "@/components/workspace-ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StorageStatus, useLocalData } from "@/hooks/use-local-data";
import { parseSnapshot, type Snapshot } from "@/lib/local-data";

export default function Home() {
  const { snapshot, loaded, commit, error } = useLocalData();
  const [pending, setPending] = useState<Snapshot | null>(null);
  const [message, setMessage] = useState("");
  const [fileError, setFileError] = useState("");
  const [reading, setReading] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  function exportData() {
    if (!snapshot) return;
    const blob = new Blob([JSON.stringify(snapshot, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "my-diary-backup.json";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function readFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    event.target.value = "";
    setPending(null);
    setMessage("");
    setFileError("");
    setReading(true);
    try {
      setPending(parseSnapshot(await file.text()));
    } catch {
      setFileError(
        "Не удалось прочитать копию. Выберите корректный JSON-файл версии 1 или 2.",
      );
    } finally {
      setReading(false);
    }
  }

  if (!snapshot) return <StorageStatus loaded={loaded} />;

  return (
    <section className="space-y-6">
      <Overview snapshot={snapshot} />
      <details className="space-y-3 rounded-2xl border bg-card p-5">
        <summary className="cursor-pointer font-medium">Резервная копия</summary>
        <p className="text-sm text-muted-foreground">
          В копию входят задачи, заметки, дневник, планы и цели. Привычки и финансы хранятся отдельно на устройстве. Импорт заменит данные
          текущего режима: локальные записи или записи аккаунта, если вы
          вошли.
        </p>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={exportData}>
            Скачать JSON
          </Button>
          <Button
            variant="outline"
            disabled={reading}
            onClick={() => fileInput.current?.click()}
          >
            Выбрать JSON
          </Button>
          <Input
            ref={fileInput}
            type="file"
            accept=".json,application/json"
            hidden
            aria-label="Резервная копия JSON"
            onChange={readFile}
          />
        </div>
        {fileError && <p role="alert">{fileError}</p>}
        {error && <p role="alert">{error}</p>}
        {message && <p role="status">{message}</p>}
        <EditorDialog
          open={!!pending}
          title="Восстановить резервную копию?"
          description="Импорт полностью заменит данные текущего режима, включая облако, если вы вошли. Сначала скачайте текущую копию, если хотите её сохранить."
          onClose={() => setPending(null)}
        >
          {pending && (
            <div className="space-y-4">
              {error && (
                <p role="alert" className="text-destructive">
                  {error}
                </p>
              )}
              <p>
                В копии {pending.tasks.length} задач, {pending.notes.length}{" "}
                заметок и {pending.diary.length} записей дневника,{" "}
                {pending.plans.length} планов и {pending.goals.length}{" "}
                целей. Импорт заменит текущие данные.
              </p>
              <div className="flex flex-wrap gap-2">
                <Button
                  onClick={() => {
                    if (commit(() => pending)) {
                      setPending(null);
                      setMessage("Резервная копия восстановлена.");
                    }
                  }}
                >
                  Заменить данные
                </Button>
                <Button variant="outline" onClick={() => setPending(null)}>
                  Отмена
                </Button>
              </div>
            </div>
          )}
        </EditorDialog>
      </details>
    </section>
  );
}
