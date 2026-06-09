"use client";

import { useState } from "react";
import {
  Home,
  QrCode,
  Bell,
  User,
  Shirt,
  UtensilsCrossed,
  CheckCircle2,
  Clock,
  ChevronRight,
  LogIn,
  BedDouble,
  Megaphone,
  MessageCircle,
} from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { Card } from "@/components/ui/card";
import { PhoneFrame, PhoneStatusBar } from "@/components/phone-frame";
import { DynamicQR } from "@/components/dynamic-qr";
import { LogoMark } from "@/components/brand/logo";
import { Avatar } from "@/components/ui/avatar";
import { useI18n } from "@/lib/i18n/provider";
import { cn } from "@/lib/utils";
import { MessagesScreen } from "./_screens/messages-screen";

type Screen = "login" | "home" | "mealQr" | "uniformQr" | "notifications" | "messages" | "profile";

const WORKER = {
  name_ar: "أحمد حسن",
  name_en: "Ahmad Hassan",
  id: "M-2204589",
  nationality_ar: "مصري",
  nationality_en: "Egyptian",
  facility_ar: "مرفق الرياض 1",
  facility_en: "Riyadh Facility 1",
  bed_ar: "المبنى ب · غرفة B-204 · سرير 2",
  bed_en: "Building B · Room B-204 · Bed 2",
  hue: 172,
};

export default function WorkerAppPage() {
  const { t, locale } = useI18n();
  const [screen, setScreen] = useState<Screen>("home");
  const [msgView, setMsgView] = useState<"list" | "thread">("list");

  const tf = (a: string, e: string) => (locale === "ar" ? a : e);

  const screens: { key: Screen; label: string; icon: React.ElementType }[] = [
    { key: "login", label: t("apps.worker.login"), icon: LogIn },
    { key: "home", label: t("apps.worker.home"), icon: Home },
    { key: "mealQr", label: t("apps.worker.mealQr"), icon: QrCode },
    { key: "uniformQr", label: t("apps.worker.uniformQr"), icon: Shirt },
    { key: "notifications", label: t("apps.worker.notifications"), icon: Bell },
    { key: "messages", label: t("apps.worker.messages"), icon: MessageCircle },
    { key: "profile", label: t("apps.worker.profile"), icon: User },
  ];

  function selectScreen(key: Screen) {
    setScreen(key);
    if (key === "messages") setMsgView("list");
  }

  return (
    <div>
      <PageHeader title={t("apps.workerTitle")} subtitle={t("apps.workerSubtitle")} />

      <div className="flex flex-col items-start gap-8 lg:flex-row lg:justify-center">
        <PhoneFrame>
          {screen === "login" ? (
            <LoginScreen onSignIn={() => setScreen("home")} t={t} />
          ) : screen === "messages" ? (
            <MessagesScreen
              view={msgView}
              onOpenThread={() => setMsgView("thread")}
              onBack={() => setMsgView("list")}
              onExit={() => setScreen("home")}
            />
          ) : (
            <div className="flex h-full flex-col bg-muted">
              <AppBar worker={WORKER} locale={locale} />
              <div className="flex-1 overflow-y-auto px-4 pb-4">
                {screen === "home" && <HomeScreen t={t} tf={tf} setScreen={setScreen} />}
                {screen === "mealQr" && <MealQrScreen t={t} />}
                {screen === "uniformQr" && <UniformQrScreen t={t} tf={tf} />}
                {screen === "notifications" && <NotificationsScreen tf={tf} />}
                {screen === "profile" && <ProfileScreen t={t} tf={tf} />}
              </div>
              <BottomNav screen={screen} setScreen={setScreen} t={t} />
            </div>
          )}
        </PhoneFrame>

        {/* Demo controls */}
        <Card className="w-full max-w-xs p-4 lg:sticky lg:top-20">
          <div className="mb-1 text-sm font-semibold">{t("apps.demoControls")}</div>
          <p className="mb-3 text-xs text-muted-foreground">{t("apps.screen")}</p>
          <div className="space-y-1.5">
            {screens.map((s) => {
              const Icon = s.icon;
              const active = screen === s.key;
              return (
                <button
                  key={s.key}
                  onClick={() => selectScreen(s.key)}
                  className={cn(
                    "relative flex w-full items-center gap-3 overflow-hidden rounded-lg border px-3 py-2.5 text-start text-sm font-medium transition-all duration-150",
                    active
                      ? "border-primary/30 bg-primary/8 text-primary"
                      : "border-transparent text-foreground hover:bg-secondary",
                  )}
                >
                  {active && (
                    <span className="absolute inset-y-1.5 start-0 w-0.5 rounded-full bg-primary" />
                  )}
                  <Icon className="size-4 shrink-0" />
                  <span>{s.label}</span>
                </button>
              );
            })}
          </div>

          {screen === "messages" && (
            <div className="mt-3 border-t border-border pt-3">
              <p className="mb-2 text-xs text-muted-foreground">{t("apps.worker.messages")}</p>
              <div className="grid grid-cols-2 gap-1.5">
                {(
                  [
                    { v: "list", label: t("apps.worker.messagesList") },
                    { v: "thread", label: t("apps.worker.messagesThread") },
                  ] as const
                ).map((o) => (
                  <button
                    key={o.v}
                    onClick={() => setMsgView(o.v)}
                    className={cn(
                      "rounded-lg border px-2 py-2 text-xs font-medium transition-colors",
                      msgView === o.v
                        ? "border-primary/30 bg-primary/8 text-primary"
                        : "border-border text-muted-foreground hover:bg-secondary",
                    )}
                  >
                    {o.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

function AppBar({ worker, locale }: { worker: typeof WORKER; locale: "ar" | "en" }) {
  return (
    <div className="bg-gradient-to-br from-brand-teal to-brand-teal-dark px-4 pb-4 text-white">
      <PhoneStatusBar dark />
      <div className="flex items-center gap-3 pt-1">
        <Avatar name={worker.name_en} hue={worker.hue} size={40} />
        <div className="leading-tight">
          <div className="text-sm font-semibold">
            {locale === "ar" ? worker.name_ar : worker.name_en}
          </div>
          <div className="tabular text-[11px] text-white/70">{worker.id}</div>
        </div>
        <LogoMark size={28} className="ms-auto" />
      </div>
    </div>
  );
}

function LoginScreen({ onSignIn, t }: { onSignIn: () => void; t: (k: string) => string }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-6 bg-gradient-to-br from-brand-teal to-brand-teal-dark p-8 text-white">
      <LogoMark size={64} />
      <div className="text-center">
        <div className="text-lg font-bold">{t("brand.platform")}</div>
        <div className="mt-1 text-sm text-white/70">{t("apps.worker.welcome")}</div>
      </div>
      <div className="mt-2 w-full space-y-3">
        <input
          defaultValue="M-2204589"
          className="h-11 w-full rounded-xl bg-white/15 px-4 text-sm text-white placeholder:text-white/50 outline-none"
        />
        <input
          type="password"
          defaultValue="••••••"
          className="h-11 w-full rounded-xl bg-white/15 px-4 text-sm text-white placeholder:text-white/50 outline-none"
        />
        <button
          onClick={onSignIn}
          className="h-11 w-full rounded-xl bg-white font-semibold text-brand-teal transition-transform active:scale-[0.98]"
        >
          {t("apps.worker.signIn")}
        </button>
      </div>
    </div>
  );
}

function HomeScreen({
  t,
  tf,
  setScreen,
}: {
  t: (k: string) => string;
  tf: (a: string, e: string) => string;
  setScreen: (s: Screen) => void;
}) {
  const meals = [
    { key: "breakfast", icon: CheckCircle2, status: "served", tone: "text-success", time: "07:12" },
    { key: "lunch", icon: QrCode, status: "available", tone: "text-primary", time: "12:30" },
    { key: "dinner", icon: Clock, status: "upcoming", tone: "text-muted-foreground", time: "19:00" },
  ];
  return (
    <div className="space-y-4 pt-4">
      <button
        onClick={() => setScreen("mealQr")}
        className="lift flex w-full items-center gap-3 rounded-2xl bg-gradient-to-br from-brand-gold to-brand-gold-light p-4 text-start text-white shadow-soft transition-transform active:scale-[0.99]"
      >
        <QrCode className="size-7" />
        <div className="flex-1">
          <div className="text-sm font-semibold">{t("apps.worker.mealQr")}</div>
          <div className="text-[11px] text-white/80">{t("apps.worker.scanAtCafeteria")}</div>
        </div>
        <ChevronRight className="size-5 rtl:-scale-x-100" />
      </button>

      <div>
        <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          {t("apps.worker.todaysMeals")}
        </div>
        <div className="space-y-2">
          {meals.map((m) => {
            const Icon = m.icon;
            return (
              <div key={m.key} className="lift flex items-center gap-3 rounded-xl border border-border bg-card p-3 shadow-soft">
                <UtensilsCrossed className="size-5 text-muted-foreground" />
                <div className="flex-1">
                  <div className="text-sm font-medium">{t(`meals.${m.key}`)}</div>
                  <div className="tabular text-[11px] text-muted-foreground">{m.time}</div>
                </div>
                <Icon className={cn("size-5", m.tone)} />
              </div>
            );
          })}
        </div>
      </div>

      <div>
        <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          {t("apps.worker.announcements")}
        </div>
        <div className="space-y-2">
          {[
            { ar: "صيانة المياه غداً ٩ ص — المبنى ب", en: "Water maintenance tomorrow 9 AM — Building B" },
            { ar: "حافلة جديدة لمنطقة العمل الساعة 6 ص", en: "New shuttle to work zone at 6 AM" },
          ].map((a, i) => (
            <div key={i} className="flex items-start gap-3 rounded-xl border border-border bg-card p-3 shadow-soft">
              <Megaphone className="mt-0.5 size-4 text-primary" />
              <p className="text-xs leading-snug">{tf(a.ar, a.en)}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function MealQrScreen({ t }: { t: (k: string) => string }) {
  return (
    <div className="flex flex-col items-center pt-6">
      <div className="text-base font-bold tracking-tight">{t("apps.worker.mealQr")}</div>
      <p className="mb-5 mt-1 text-center text-xs text-muted-foreground">
        {t("apps.worker.scanAtCafeteria")}
      </p>
      <DynamicQR size={180} interval={30} />
      <div className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3.5 py-1.5 text-xs font-semibold text-primary">
        <Clock className="size-3.5" />
        {t("apps.worker.secureCode")}
      </div>
      <div className="mt-6 flex w-full items-center gap-3 rounded-2xl border border-border bg-card p-3 shadow-soft">
        <Avatar name={WORKER.name_en} hue={WORKER.hue} size={40} />
        <div className="leading-tight">
          <div className="text-sm font-semibold">{WORKER.name_ar}</div>
          <div className="tabular text-xs text-muted-foreground">{WORKER.id}</div>
        </div>
      </div>
    </div>
  );
}

function UniformQrScreen({
  t,
  tf,
}: {
  t: (k: string) => string;
  tf: (a: string, e: string) => string;
}) {
  const items = [
    { ar: "زي العمل — مقاس L", en: "Work uniform — size L", n: "×2" },
    { ar: "حذاء سلامة — 43", en: "Safety boots — 43", n: "×1" },
    { ar: "خوذة + قفازات", en: "Helmet + gloves", n: "×1" },
  ];
  return (
    <div className="flex flex-col items-center pt-6">
      <div className="grid size-12 place-items-center rounded-2xl bg-primary/10 text-primary">
        <Shirt className="size-6" />
      </div>
      <div className="mt-3 text-sm font-semibold">{t("apps.worker.uniformPickup")}</div>
      <p className="mb-4 mt-1 max-w-[15rem] text-center text-xs text-muted-foreground">
        {t("apps.worker.uniformDesc")}
      </p>
      <DynamicQR size={180} interval={45} />
      <div className="mt-5 w-full space-y-2">
        {items.map((it, i) => (
          <div key={i} className="flex items-center justify-between rounded-xl border border-border bg-card p-3 text-xs shadow-soft">
            <span>{tf(it.ar, it.en)}</span>
            <span className="tabular font-semibold text-muted-foreground">{it.n}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function NotificationsScreen({ tf }: { tf: (a: string, e: string) => string }) {
  const items = [
    { ar: "تم تقديم وجبة الإفطار بنجاح ✓", en: "Breakfast served successfully ✓", time: "07:12", tone: "text-success" },
    { ar: "تذكير: استلام الزي الجديد", en: "Reminder: collect your new uniform", time: "Yesterday", tone: "text-primary" },
    { ar: "تحديث: تغيير موعد الحافلة", en: "Update: shuttle schedule changed", time: "2d", tone: "text-warning" },
    { ar: "تم تجديد إقامتك بنجاح", en: "Your Iqama was renewed successfully", time: "5d", tone: "text-success" },
  ];
  return (
    <div className="space-y-2 pt-4">
      {items.map((it, i) => (
        <div key={i} className="flex items-start gap-3 rounded-xl border border-border bg-card p-3 shadow-soft">
          <Bell className={cn("mt-0.5 size-4", it.tone)} />
          <div className="flex-1">
            <p className="text-xs leading-snug">{tf(it.ar, it.en)}</p>
            <p className="tabular mt-0.5 text-[10px] text-muted-foreground">{it.time}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

function ProfileScreen({
  t,
  tf,
}: {
  t: (k: string) => string;
  tf: (a: string, e: string) => string;
}) {
  const rows = [
    { label: t("common.iqama"), value: WORKER.id, mono: true },
    { label: t("common.nationality"), value: tf(WORKER.nationality_ar, WORKER.nationality_en) },
    { label: t("common.facility"), value: tf(WORKER.facility_ar, WORKER.facility_en) },
  ];
  return (
    <div className="pt-6">
      <div className="flex flex-col items-center">
        <Avatar name={WORKER.name_en} hue={WORKER.hue} size={72} />
        <div className="mt-3 text-base font-bold">{tf(WORKER.name_ar, WORKER.name_en)}</div>
        <div className="tabular text-xs text-muted-foreground">{WORKER.id}</div>
      </div>
      <div className="mt-5 overflow-hidden rounded-xl border border-border bg-card shadow-soft">
        {rows.map((r) => (
          <div key={r.label} className="flex items-center justify-between border-b border-border px-4 py-3 last:border-0">
            <span className="text-xs text-muted-foreground">{r.label}</span>
            <span className={cn("text-sm font-medium", r.mono && "tabular")}>{r.value}</span>
          </div>
        ))}
      </div>
      <div className="mt-3 flex items-center gap-3 rounded-xl border border-border bg-card p-4 shadow-soft">
        <BedDouble className="size-5 text-primary" />
        <div>
          <div className="text-[11px] text-muted-foreground">{t("apps.worker.bedAssignment")}</div>
          <div className="text-sm font-medium">{tf(WORKER.bed_ar, WORKER.bed_en)}</div>
        </div>
      </div>
    </div>
  );
}

function BottomNav({
  screen,
  setScreen,
  t,
}: {
  screen: Screen;
  setScreen: (s: Screen) => void;
  t: (k: string) => string;
}) {
  const tabs: { key: Screen; icon: React.ElementType; label: string }[] = [
    { key: "home", icon: Home, label: t("apps.worker.home") },
    { key: "mealQr", icon: QrCode, label: t("apps.worker.mealQr") },
    { key: "notifications", icon: Bell, label: t("apps.worker.notifications") },
    { key: "profile", icon: User, label: t("apps.worker.profile") },
  ];
  return (
    <div className="flex items-center justify-around border-t border-border bg-card px-2 pb-5 pt-2">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const active = screen === tab.key;
        return (
          <button
            key={tab.key}
            onClick={() => setScreen(tab.key)}
            className={cn(
              "flex flex-col items-center gap-0.5 rounded-lg px-3 py-1 text-[10px] font-medium transition-colors",
              active ? "text-primary" : "text-muted-foreground",
            )}
          >
            <Icon className="size-5" />
            <span>{tab.label}</span>
          </button>
        );
      })}
    </div>
  );
}
