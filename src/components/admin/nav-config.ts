import {
  FileText,
  Images,
  Inbox,
  Layers,
  LayoutDashboard,
  type LucideIcon,
  ScrollText,
  Search,
  Settings,
  Users,
  ListTree,
  UserRound,
  GraduationCap,
  School,
  Camera,
  CircleHelp,
  Newspaper,
  ArrowRightLeft,
  CalendarDays,
  Bot,
  MapPinned,
} from "lucide-react";

export interface AdminNavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  adminOnly?: boolean;
  ready: boolean;
}

export const adminNav: AdminNavItem[] = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard, ready: true },
  { label: "Pages", href: "/admin/pages", icon: FileText, ready: true },
  { label: "Classes and fees", href: "/admin/classes", icon: GraduationCap, ready: true },
  { label: "Facilities", href: "/admin/facilities", icon: School, ready: true },
  { label: "Gallery albums", href: "/admin/gallery", icon: Camera, ready: true },
  { label: "Notices", href: "/admin/notices", icon: Newspaper, ready: true },
  { label: "Events and dates", href: "/admin/events", icon: CalendarDays, ready: true },
  { label: "FAQs", href: "/admin/faqs", icon: CircleHelp, ready: true },
  { label: "Collections", href: "/admin/collections", icon: Layers, ready: false },
  { label: "Navigation", href: "/admin/navigation", icon: ListTree, ready: true },
  { label: "Staff", href: "/admin/staff", icon: UserRound, ready: true },
  { label: "Media", href: "/admin/media", icon: Images, ready: true },
  { label: "Inquiries", href: "/admin/inquiries", icon: Inbox, ready: true },
  { label: "SEO", href: "/admin/seo", icon: Search, ready: true },
  { label: "Redirects", href: "/admin/redirects", icon: ArrowRightLeft, ready: true },
  { label: "AI crawlers", href: "/admin/ai-crawlers", icon: Bot, adminOnly: true, ready: true },
  { label: "Local listings guide", href: "/admin/local-seo", icon: MapPinned, ready: true },
  {
    label: "Site settings",
    href: "/admin/settings",
    icon: Settings,
    adminOnly: true,
    ready: true,
  },
  { label: "Users", href: "/admin/users", icon: Users, adminOnly: true, ready: true },
  { label: "Audit log", href: "/admin/audit", icon: ScrollText, adminOnly: true, ready: false },
];
