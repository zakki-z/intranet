import {
  BookOpenText, Bot, FolderOpen, GraduationCap, LayoutDashboard, LifeBuoy, ShieldCheck, Users, Briefcase, KanbanSquare,
  type LucideIcon,
} from "lucide-react";
import type { Permission } from "@/lib/permissions";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  permission: Permission;
}

export const NAV_GROUPS: { label: string; items: NavItem[] }[] = [
  {
    label: "Workspace",
    items: [
      { href: "/", label: "Dashboard", icon: LayoutDashboard, permission: "dashboard.view" },
      { href: "/projects", label: "Projects", icon: KanbanSquare, permission: "projects.view" },
      { href: "/documents", label: "Documents", icon: FolderOpen, permission: "documents.view" },
      { href: "/knowledge", label: "Knowledge Base", icon: BookOpenText, permission: "knowledge.view" },
      { href: "/assistant", label: "AI Assistant", icon: Bot, permission: "assistant.use" },
    ],
  },
  {
    label: "Learning",
    items: [{ href: "/academy", label: "Academy", icon: GraduationCap, permission: "academy.view" }],
  },
  {
    label: "Company",
    items: [
      { href: "/people", label: "People & Teams", icon: Users, permission: "people.view" },
      { href: "/hr", label: "HR & Admin", icon: Briefcase, permission: "hr.view" },
      { href: "/support", label: "IT & Support", icon: LifeBuoy, permission: "support.view" },
    ],
  },
  {
    label: "Administration",
    items: [{ href: "/admin", label: "Access Management", icon: ShieldCheck, permission: "admin.view" }],
  },
];

export function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}
