"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { Wordmark } from "@/components/common/wordmark";
import { PersonAvatar } from "@/components/common/person";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { ROLE_LABEL } from "@/lib/permissions";
import { fullName, useViewer } from "@/lib/services/core";
import { cn } from "@/lib/utils";
import { isActive, NAV_GROUPS } from "./nav";

export function SidebarNav({ collapsed = false, onNavigate }: { collapsed?: boolean; onNavigate?: () => void }) {
  const pathname = usePathname();
  const viewer = useViewer();

  return (
    <nav aria-label="Main" className="flex-1 space-y-6 overflow-y-auto px-3 py-4">
      {NAV_GROUPS.map((group) => {
        const items = group.items.filter((i) => viewer.can(i.permission));
        if (!items.length) return null;
        return (
          <div key={group.label}>
            {!collapsed && <div className="mb-1.5 px-2.5 text-[0.68rem] font-medium uppercase tracking-[0.18em] text-sidebar-muted">{group.label}</div>}
            <ul className="space-y-0.5">
              {items.map((item) => {
                const active = isActive(pathname, item.href);
                const link = (
                  <Link
                    href={item.href}
                    onClick={onNavigate}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "group flex h-9 items-center gap-3 rounded-md px-2.5 text-sm outline-none transition-colors focus-visible:ring-2 focus-visible:ring-sidebar-ring",
                      active ? "bg-sidebar-primary font-medium text-sidebar-primary-foreground" : "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-foreground",
                      collapsed && "justify-center px-0",
                    )}
                  >
                    <item.icon className="size-4 shrink-0" aria-hidden />
                    {collapsed ? <span className="sr-only">{item.label}</span> : <span className="truncate">{item.label}</span>}
                  </Link>
                );
                return (
                  <li key={item.href}>
                    {collapsed ? (
                      <Tooltip>
                        <TooltipTrigger asChild>{link}</TooltipTrigger>
                        <TooltipContent side="right">{item.label}</TooltipContent>
                      </Tooltip>
                    ) : (
                      link
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </nav>
  );
}

export function SidebarBrand({ collapsed }: { collapsed?: boolean }) {
  return (
    <Link href="/" className="flex h-14 items-center gap-2 px-5 text-sidebar-foreground outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring">
      {collapsed ? (
        <span className="text-lg">
          <span className="sr-only">penrose intranet</span>
          <span aria-hidden className="font-bold">p</span>
        </span>
      ) : (
        <Wordmark className="text-xl" suffix="intranet" />
      )}
    </Link>
  );
}

function SidebarUser({ collapsed }: { collapsed: boolean }) {
  const { user, role } = useViewer();
  return (
    <Link
      href={`/people/${user.id}`}
      className={cn("flex items-center gap-3 rounded-md p-2 outline-none hover:bg-sidebar-accent focus-visible:ring-2 focus-visible:ring-sidebar-ring", collapsed && "justify-center")}
    >
      <PersonAvatar person={user} size="sm" className="bg-sidebar-primary text-sidebar-primary-foreground" />
      {!collapsed && (
        <span className="min-w-0">
          <span className="block truncate text-sm font-medium text-sidebar-foreground">{fullName(user)}</span>
          <span className="block truncate text-xs text-sidebar-muted">{ROLE_LABEL[role]} · {user.location === "brighton" ? "Brighton" : "Oujda"}</span>
        </span>
      )}
    </Link>
  );
}

export function Sidebar({ collapsed, onToggle }: { collapsed: boolean; onToggle: () => void }) {
  return (
    <aside
      className={cn(
        "sticky top-0 hidden h-dvh shrink-0 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground transition-[width] duration-200 lg:flex",
        collapsed ? "w-[68px]" : "w-64",
      )}
    >
      <SidebarBrand collapsed={collapsed} />
      <SidebarNav collapsed={collapsed} />
      <div className="space-y-1 border-t border-sidebar-border p-3">
        <SidebarUser collapsed={collapsed} />
        <button
          type="button"
          onClick={onToggle}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          aria-expanded={!collapsed}
          className={cn(
            "flex h-9 w-full items-center gap-3 rounded-md px-2.5 text-sm text-sidebar-muted outline-none hover:bg-sidebar-accent hover:text-sidebar-foreground focus-visible:ring-2 focus-visible:ring-sidebar-ring",
            collapsed && "justify-center px-0",
          )}
        >
          {collapsed ? <PanelLeftOpen className="size-4" /> : <PanelLeftClose className="size-4" />}
          {!collapsed && <span>Collapse</span>}
        </button>
      </div>
    </aside>
  );
}
