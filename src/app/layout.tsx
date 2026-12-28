import type { Metadata, Viewport } from "next";
import "@fontsource-variable/onest";
import "./globals.css";
import { Navigation } from "@/components/navigation";
import StoreProvider from "@/store/providers";
import { SyncStatus } from "@/components/sync-status";
import { ServiceWorker } from "@/components/service-worker";

export const metadata: Metadata = {
  title: "Мой дневник",
  description: "Личные задачи, заметки и дневник для саморефлексии",
  appleWebApp: { capable: true, statusBarStyle: "black-translucent", title: "Дневник" },
  icons: { apple: "/icons/apple-touch-icon.png" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#101117",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ru" className="dark h-full antialiased">
      <body className="workspace flex h-dvh flex-col overflow-hidden pt-[env(safe-area-inset-top)]">
        <StoreProvider>
          <ServiceWorker />
          <div className="mx-auto flex min-h-0 w-full max-w-7xl flex-1">
            <Navigation />
            <main className="min-w-0 flex-1 overflow-y-auto scroll-pb-28 md:scroll-pb-10">
              <div className="mx-auto max-w-5xl px-4 pt-5 pb-[calc(6rem+env(safe-area-inset-bottom))] sm:px-6 md:px-8 md:py-8 lg:px-10"><SyncStatus />{children}</div>
            </main>
          </div>
          <Navigation mobile />
        </StoreProvider>
      </body>
    </html>
  );
}
