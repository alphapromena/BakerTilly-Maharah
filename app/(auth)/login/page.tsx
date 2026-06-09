"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2, Lock, Mail } from "lucide-react";
import { LogoMark } from "@/components/brand/logo";
import { LanguageToggle } from "@/components/language-toggle";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n/provider";

export default function LoginPage() {
  const { t } = useI18n();
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => router.push("/"), 650);
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-muted p-4">
      {/* ambient brand backdrop */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -top-32 -end-32 size-[480px] rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute -bottom-40 -start-24 size-[420px] rounded-full bg-brand-turquoise/10 blur-3xl" />
        <div className="absolute end-10 bottom-10 size-[260px] rounded-full bg-brand-gold/10 blur-3xl" />
      </div>

      <div className="absolute end-4 top-4">
        <LanguageToggle />
      </div>

      <div className="relative w-full max-w-md animate-slide-up">
        <div className="rounded-2xl border border-border bg-card p-8 shadow-xl">
          <div className="flex flex-col items-center text-center">
            <LogoMark size={56} />
            <h1 className="mt-5 text-xl font-bold tracking-tight text-foreground">
              {t("login.title")}
            </h1>
            <p className="mt-1.5 max-w-xs text-sm text-muted-foreground">
              {t("login.subtitle")}
            </p>
          </div>

          <form onSubmit={onSubmit} className="mt-7 space-y-4">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">
                {t("login.email")}
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="email"
                  defaultValue="manager@maharah.com"
                  placeholder={t("login.emailPlaceholder")}
                  className="h-11 w-full rounded-lg border border-input bg-card ps-10 pe-3 text-sm outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-ring/30"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">
                {t("login.password")}
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="password"
                  defaultValue="demo1234"
                  placeholder={t("login.passwordPlaceholder")}
                  className="h-11 w-full rounded-lg border border-input bg-card ps-10 pe-3 text-sm outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-ring/30"
                />
              </div>
            </div>

            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 text-muted-foreground">
                <input type="checkbox" defaultChecked className="size-4 rounded accent-primary" />
                {t("login.remember")}
              </label>
              <button type="button" className="font-medium text-primary hover:underline">
                {t("login.forgot")}
              </button>
            </div>

            <Button type="submit" size="lg" className="w-full" disabled={loading}>
              {loading ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <>
                  {t("login.signIn")}
                  <ArrowRight className="size-4 rtl:rotate-180" />
                </>
              )}
            </Button>

            <p className="text-center text-xs text-muted-foreground">
              {t("login.demoHint")}
            </p>
          </form>
        </div>

        <p className="mt-5 text-center text-xs text-muted-foreground">
          {t("brand.poweredBy")}
        </p>
      </div>
    </div>
  );
}
