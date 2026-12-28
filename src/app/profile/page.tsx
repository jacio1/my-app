"use client";

import { Cloud, LogOut, UserRound } from "lucide-react";
import { useState } from "react";
import { useCloud } from "@/components/cloud-provider";
import { InstallApp } from "@/components/install-app";
import { IntegrationSettings } from "@/components/integration-settings";
import { PageHeader, SettingsSection } from "@/components/workspace-ui";
import { Button } from "@/components/ui/button";
import { cloudConfigured } from "@/lib/firebase-client";

export default function ProfilePage() {
  const { user, login, logout, ready, status, importLocal, recovery } = useCloud();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const firstLetter = user?.displayName?.trim().charAt(0) || user?.email?.charAt(0);

  async function changeAccount() {
    setBusy(true);
    setMessage("");
    try {
      if (user) await logout();
      else await login();
    } finally {
      setBusy(false);
    }
  }

  function downloadRecovery() {
    const url = URL.createObjectURL(new Blob([JSON.stringify(recovery, null, 2)], { type: "application/json" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "my-diary-recovery.json";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <section className="space-y-5">
      <PageHeader title="Ваше пространство" />
      <section className="space-y-4 rounded-3xl bg-card p-5 text-sm leading-relaxed sm:p-6">
        <div className="flex items-center gap-4">
          <span className="grid size-16 shrink-0 place-items-center rounded-full bg-[#ffcfb0] text-2xl font-semibold text-primary-foreground uppercase">
            {firstLetter || <UserRound className="size-8" />}
          </span>
          <div className="min-w-0 [overflow-wrap:anywhere]">
            <h2 className="text-xl font-semibold tracking-tight">{user ? user.displayName || "Ваш аккаунт" : "Гостевой профиль"}</h2>
            <p className="text-muted-foreground">{user ? user.email : "Записи в этом браузере"}</p>
          </div>
        </div>
        {user ? (
          <>
            <p className="max-w-prose text-muted-foreground">
              Здесь можно добавить в аккаунт гостевые записи из этого браузера. Их локальная копия сохранится.
            </p>
            <div className="flex flex-wrap gap-2">
              <Button className="h-auto min-h-12 whitespace-normal max-sm:w-full" disabled={!ready || busy} onClick={() => {
                if (importLocal()) setMessage("Записи добавлены в аккаунт. Дождитесь статуса «Синхронизировано».");
              }}>Перенести локальные записи</Button>
              <Button className="max-sm:w-full" variant="ghost" disabled={busy || status === "pending"} onClick={changeAccount}>
                <LogOut aria-hidden />Выйти
              </Button>
            </div>
          </>
        ) : (
          <>
            <p className="max-w-prose text-muted-foreground">
              {cloudConfigured
                ? "Войдите через Google и перенесите записи в аккаунт, чтобы открыть их на других устройствах."
                : "Облачная синхронизация пока не настроена. Вы можете вести дневник на этом устройстве."}
            </p>
            <Button className="max-sm:w-full" disabled={busy || !cloudConfigured} onClick={changeAccount}>
              {busy ? "Открываем Google…" : "Войти через Google"}
            </Button>
          </>
        )}
        {message && <p role="status">{message}</p>}
        {recovery && (
          <div className="space-y-3 border-t pt-4">
            <p>Сервер отклонил часть изменений. Скачайте их копию перед очисткой данных браузера. В ней могут быть старые версии других записей.</p>
            <Button variant="outline" className="h-auto min-h-12 whitespace-normal" onClick={downloadRecovery}>
              Скачать копию отклонённых правок
            </Button>
          </div>
        )}
      </section>
      <div className="space-y-3">
        <SettingsSection title="Хранение и синхронизация" icon={Cloud} color="#aecfff">
          <p>После входа задачи, заметки, дневник, планы и цели доступны на устройствах с тем же аккаунтом. Привычки и финансы хранятся только в этом браузере, отдельно для каждого профиля.</p>
          <p className="text-muted-foreground">
            Без сети изменения сохраняются на устройстве. После подключения дневник отправит их в облако.
            Если одно поле менялось на двух устройствах, сохранится последнее полученное сервером значение.
            Используйте личное устройство, поскольку браузер хранит офлайн-копию.
          </p>
        </SettingsSection>
        <InstallApp />
        <IntegrationSettings key={user?.uid ?? "guest"} />
      </div>
    </section>
  );
}
