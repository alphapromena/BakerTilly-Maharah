import {
  LayoutDashboard,
  Building2,
  MapPin,
  Users,
  MessageCircle,
  UtensilsCrossed,
  Smartphone,
  Tablet,
  ShieldCheck,
  BarChart3,
  Settings,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  href: string;
  icon: LucideIcon;
  /** i18n key for the label */
  labelKey: string;
  /** when true, show the live unread-messages badge from the app store */
  unreadBadge?: boolean;
  /** when true, show a small green pulsing "live data" dot next to the label */
  liveDot?: boolean;
}

export interface NavGroup {
  /** i18n key for the group heading */
  titleKey: string;
  items: NavItem[];
}

export const NAV: NavGroup[] = [
  {
    titleKey: "nav.operations",
    items: [
      { href: "/", icon: LayoutDashboard, labelKey: "nav.dashboard" },
      { href: "/facilities", icon: Building2, labelKey: "nav.facilities" },
      { href: "/tracking", icon: MapPin, labelKey: "nav.tracking", liveDot: true },
      { href: "/workers", icon: Users, labelKey: "nav.workers" },
      { href: "/messages", icon: MessageCircle, labelKey: "nav.messages", unreadBadge: true },
      { href: "/meals", icon: UtensilsCrossed, labelKey: "nav.meals" },
    ],
  },
  {
    titleKey: "nav.apps",
    items: [
      { href: "/apps/worker", icon: Smartphone, labelKey: "nav.workerApp" },
      { href: "/apps/staff", icon: Tablet, labelKey: "nav.staffApp" },
    ],
  },
  {
    titleKey: "nav.governance",
    items: [
      { href: "/compliance", icon: ShieldCheck, labelKey: "nav.compliance" },
      { href: "/analytics", icon: BarChart3, labelKey: "nav.analytics" },
    ],
  },
  {
    titleKey: "nav.system",
    items: [{ href: "/settings", icon: Settings, labelKey: "nav.settings" }],
  },
];
