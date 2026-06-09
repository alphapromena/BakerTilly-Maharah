import type { Metadata } from "next";
import { Inter, IBM_Plex_Sans_Arabic, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { I18nProvider } from "@/lib/i18n/provider";
import { AppStoreProvider } from "@/lib/state/app-store";
import { ToastViewport } from "@/components/toast-viewport";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const plexArabic = IBM_Plex_Sans_Arabic({
  variable: "--font-arabic",
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const mono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Maharah — Smart Accommodation Platform",
  description:
    "AI-powered accommodation management for Maharah Human Resources — centralized monitoring, safety detection, meal anti-fraud, and government compliance.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  // Arabic / RTL is the default; the client provider syncs lang+dir and restores
  // any saved preference on mount.
  return (
    <html
      lang="ar"
      dir="rtl"
      className={`${inter.variable} ${plexArabic.variable} ${mono.variable} h-full antialiased`}
    >
      <body className="min-h-full">
        <I18nProvider>
          <AppStoreProvider>
            {children}
            <ToastViewport />
          </AppStoreProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
