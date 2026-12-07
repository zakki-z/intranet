"use client";

import { usePathname } from "next/navigation";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { permissionForPath } from "@/lib/permissions";
import { buildViewer, DemoContext, useCan, useViewer } from "@/lib/services/core";
import { useDemoState } from "@/lib/store/demo-store";
import { AccessDenied } from "./access-denied";
import { CommandPalette } from "./command-palette";
import { Sidebar } from "./sidebar";
import { ShellSkeleton } from "./skeletons";
import { Topbar } from "./topbar";

const COLLAPSE_KEY = "penrose-sidebar-collapsed";

export function AppShell({ children }: { children: ReactNode }) {
  const db = useDemoState();
  const value = useMemo(() => (db ? { db, viewer: buildViewer(db) } : null), [db]);
  if (!value) return <ShellSkeleton />;
  return (
    <DemoContext.Provider value={value}>
      <LoadedShell>{children}</LoadedShell>
    </DemoContext.Provider>
  );
}

function readCollapsed() {
  try {
    return window.localStorage.getItem(COLLAPSE_KEY) === "1";
  } catch {
    return false;
  }
}

function LoadedShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const viewerId = useViewer().user.id;
  // Only mounted on the client (after the store loads), so reading storage here is safe.
  const [collapsed, setCollapsed] = useState(readCollapsed);
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const toggle = () => {
    setCollapsed((c) => {
      try {
        window.localStorage.setItem(COLLAPSE_KEY, c ? "0" : "1");
      } catch {
        // ignore
      }
      return !c;
    });
  };

  return (
    <div className="flex min-h-dvh">
      <a href="#main" className="sr-only z-50 rounded-md bg-background px-3 py-2 focus:not-sr-only focus:fixed focus:top-2 focus:left-2">
        Skip to content
      </a>
      <Sidebar collapsed={collapsed} onToggle={toggle} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar onOpenSearch={() => setSearchOpen(true)} />
        <main id="main" tabIndex={-1} className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 outline-none sm:px-6 lg:px-8 lg:py-8">
          {/* Keyed by user so page state (filters, tabs) resets when the role changes. */}
          <Guard key={viewerId} pathname={pathname}>{children}</Guard>
        </main>
      </div>
      <CommandPalette open={searchOpen} onOpenChange={setSearchOpen} />
    </div>
  );
}

function Guard({ pathname, children }: { pathname: string; children: ReactNode }) {
  const permission = permissionForPath(pathname);
  const allowed = useCan(permission);
  return allowed ? <>{children}</> : <AccessDenied permission={permission} />;
}
