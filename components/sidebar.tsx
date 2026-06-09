"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/brand/logo";
import { NAV } from "@/components/nav-config";
import { useI18n } from "@/lib/i18n/provider";
import { useApp } from "@/lib/state/app-store";
import { cn } from "@/lib/utils";

function isActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(href + "/");
}

export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const { t } = useI18n();
  const { messageUnread } = useApp();

  return (
    <aside className="flex h-full w-[264px] flex-col bg-sidebar text-sidebar-foreground">
      <div className="px-5 py-5">
        <Link href="/" onClick={onNavigate} className="block">
          <Logo variant="dark" />
        </Link>
      </div>

      <nav className="flex-1 space-y-6 overflow-y-auto px-3 pb-4">
        {NAV.map((group) => (
          <div key={group.titleKey}>
            <div className="px-3.5 pb-2 text-[10px] font-medium uppercase tracking-[0.08em] text-white/35">
              {t(group.titleKey)}
            </div>
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const active = isActive(pathname, item.href);
                const Icon = item.icon;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={onNavigate}
                      className={cn(
                        "group relative flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-[13.5px] font-medium leading-6 transition-all duration-150",
                        active
                          ? "bg-white/[0.07] text-white"
                          : "text-white/65 hover:bg-white/5 hover:text-white",
                      )}
                    >
                      {active && (
                        <span className="absolute inset-y-0 end-0 my-auto h-6 w-0.5 rounded-full bg-sidebar-active" />
                      )}
                      <Icon
                        className={cn(
                          "size-[18px] shrink-0 transition-colors",
                          active ? "text-sidebar-active" : "text-white/55 group-hover:text-white/80",
                        )}
                      />
                      <span className="truncate">{t(item.labelKey)}</span>
                      {item.liveDot && (
                        <span className="relative ms-1.5 flex size-2 shrink-0">
                          <span className="live-dot absolute inline-flex size-2 rounded-full bg-success/70" />
                          <span className="relative inline-flex size-2 rounded-full bg-success" />
                        </span>
                      )}
                      {item.unreadBadge && messageUnread > 0 && (
                        <span className="ms-auto grid h-5 min-w-5 place-items-center rounded-full bg-danger px-1 text-[10px] font-bold leading-none text-white tabular">
                          {messageUnread}
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
    </aside>
  );
}
