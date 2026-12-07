"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { useState } from "react";
import { Bell, BriefcaseBusiness, CheckCheck, Info, Menu, Moon, RotateCcw, Search, Sun, User } from "lucide-react";
import { toast } from "sonner";
import { PersonAvatar } from "@/components/common/person";
import { Wordmark } from "@/components/common/wordmark";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { relative } from "@/lib/dates";
import { ROLE_LABEL } from "@/lib/permissions";
import { fullName, useViewer } from "@/lib/services/core";
import { useNotifications, useSession } from "@/lib/services/session";
import { cn } from "@/lib/utils";
import { SidebarBrand, SidebarNav } from "./sidebar";

export function Topbar({ onOpenSearch }: { onOpenSearch: () => void }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b bg-background/85 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/70 sm:px-6">
      <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open navigation" onClick={() => setMobileOpen(true)}>
        <Menu />
      </Button>
      <Link href="/" className="mr-1 text-lg max-[360px]:hidden lg:hidden">
        <Wordmark />
      </Link>
      <button
        type="button"
        onClick={onOpenSearch}
        className="flex h-9 min-w-0 items-center gap-2 rounded-lg border bg-card px-3 text-sm text-muted-foreground outline-none transition-colors hover:border-foreground/30 focus-visible:ring-2 focus-visible:ring-ring max-sm:size-9 max-sm:shrink-0 max-sm:justify-center max-sm:px-0 sm:w-72 md:w-96"
        aria-label="Search (Command K)"
      >
        <Search className="size-4 shrink-0" />
        <span className="hidden truncate sm:inline">Search people, projects, articles…</span>
        <kbd className="ml-auto hidden rounded border bg-muted px-1.5 font-mono text-[0.7rem] sm:inline">⌘K</kbd>
      </button>
      <div className="ml-auto flex items-center gap-1 sm:gap-2">
        <RoleSwitcher />
        <div className="hidden sm:block">
          <ThemeToggle />
        </div>
        <NotificationsButton />
        <UserMenu />
      </div>
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="w-72 border-sidebar-border bg-sidebar p-0 text-sidebar-foreground [&>button]:text-sidebar-foreground">
          <SheetTitle className="sr-only">Navigation</SheetTitle>
          <SheetDescription className="sr-only">Main navigation</SheetDescription>
          <div className="flex h-full flex-col">
            <SidebarBrand />
            <SidebarNav onNavigate={() => setMobileOpen(false)} />
          </div>
        </SheetContent>
      </Sheet>
    </header>
  );
}

function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const dark = resolvedTheme === "dark";
  return (
    <Button variant="ghost" size="icon" aria-label={dark ? "Switch to light mode" : "Switch to dark mode"} onClick={() => setTheme(dark ? "light" : "dark")}>
      {dark ? <Sun /> : <Moon />}
    </Button>
  );
}

function RoleSwitcher() {
  const { viewer, personas, switchTo } = useSession();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className="h-9 gap-2 px-2.5" aria-label={`Role: ${ROLE_LABEL[viewer.role]}. Switch role`}>
          <BriefcaseBusiness className="size-4" />
          <span className="hidden sm:inline">Viewing as</span>
          <span className="font-semibold">{ROLE_LABEL[viewer.role]}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-72">
        <DropdownMenuLabel className="text-xs font-normal text-muted-foreground">Switch role (demo). Navigation, data and actions change immediately.</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuRadioGroup
          value={viewer.user.id}
          onValueChange={(id) => {
            const p = personas.find((x) => x.person?.id === id);
            switchTo(id);
            if (p?.person) toast.success(`Now viewing as ${fullName(p.person)}`, { description: `${ROLE_LABEL[p.role]} · ${p.person.title}` });
          }}
        >
          {personas.map(({ role, person }) => (
            <DropdownMenuRadioItem key={role} value={person?.id ?? `none-${role}`} disabled={!person} className="py-2">
              <span className="flex min-w-0 flex-col">
                <span className="font-medium">{ROLE_LABEL[role]}</span>
                <span className="truncate text-xs text-muted-foreground">{person ? `${fullName(person)} · ${person.title}` : "Nobody has this role"}</span>
              </span>
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function NotificationsButton() {
  const { list, unread, markRead, markAllRead } = useNotifications();
  const [open, setOpen] = useState(false);
  const router = useRouter();
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative" aria-label={`Notifications${unread ? `, ${unread} unread` : ""}`}>
          <Bell />
          {unread > 0 && (
            <span className="absolute top-1 right-1 flex min-w-4 items-center justify-center rounded-full bg-danger px-1 text-[0.6rem] font-semibold leading-4 text-white">{unread}</span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-[min(22rem,calc(100vw-2rem))] p-0">
        <div className="flex items-center justify-between border-b px-4 py-3">
          <p className="text-sm font-semibold">Notifications</p>
          <Button variant="ghost" size="xs" onClick={markAllRead} disabled={!unread}>
            <CheckCheck /> Mark all read
          </Button>
        </div>
        {list.length === 0 ? (
          <p className="px-4 py-10 text-center text-sm text-muted-foreground">You are all caught up.</p>
        ) : (
          <ul className="max-h-96 divide-y overflow-y-auto">
            {list.map((n) => (
              <li key={n.id}>
                <button
                  type="button"
                  className="flex w-full gap-3 px-4 py-3 text-left outline-none hover:bg-muted focus-visible:bg-muted"
                  onClick={() => {
                    markRead(n.id);
                    setOpen(false);
                    router.push(n.href);
                  }}
                >
                  <span className={cn("mt-1.5 size-2 shrink-0 rounded-full", n.read ? "bg-transparent" : "bg-info")} aria-hidden />
                  <span className="min-w-0">
                    <span className={cn("block text-sm", !n.read && "font-medium")}>{n.title}</span>
                    <span className="block truncate text-xs text-muted-foreground">{n.body}</span>
                    <span className="mt-0.5 block text-[0.7rem] text-muted-foreground">{relative(n.at)}</span>
                  </span>
                  {!n.read && <span className="sr-only">Unread</span>}
                </button>
              </li>
            ))}
          </ul>
        )}
      </PopoverContent>
    </Popover>
  );
}

function UserMenu() {
  const viewer = useViewer();
  const { resetDemo } = useSession();
  const { resolvedTheme, setTheme } = useTheme();
  const [confirmReset, setConfirmReset] = useState(false);
  const [about, setAbout] = useState(false);
  const router = useRouter();

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button type="button" className="rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2" aria-label={`Account menu for ${fullName(viewer.user)}`}>
            <PersonAvatar person={viewer.user} size="sm" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-60">
          <DropdownMenuLabel className="font-normal">
            <span className="block font-medium">{fullName(viewer.user)}</span>
            <span className="block text-xs text-muted-foreground">{viewer.user.email}</span>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuGroup>
            <DropdownMenuItem onSelect={() => router.push(`/people/${viewer.user.id}`)}>
              <User /> My profile
            </DropdownMenuItem>
            {viewer.can("hr.view") && (
              <DropdownMenuItem onSelect={() => router.push("/hr")}>
                <BriefcaseBusiness /> My HR
              </DropdownMenuItem>
            )}
            <DropdownMenuItem onSelect={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}>
              {resolvedTheme === "dark" ? <Sun /> : <Moon />} {resolvedTheme === "dark" ? "Light mode" : "Dark mode"}
            </DropdownMenuItem>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={() => setAbout(true)}>
            <Info /> About this demo
          </DropdownMenuItem>
          <DropdownMenuItem variant="destructive" onSelect={() => setConfirmReset(true)}>
            <RotateCcw /> Reset demo data
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <AlertDialog open={confirmReset} onOpenChange={setConfirmReset}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Reset demo data?</AlertDialogTitle>
            <AlertDialogDescription>
              Tasks, leave requests, tickets, uploads, training progress and permission changes go back to the starting data. Your current role is kept.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                resetDemo();
                toast.success("Demo data reset");
              }}
            >
              Reset
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog open={about} onOpenChange={setAbout}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>About this demo</DialogTitle>
            <DialogDescription>A clickable mock of the penrose intranet for validating structure and UX.</DialogDescription>
          </DialogHeader>
          <ul className="list-disc space-y-1.5 pl-5 text-sm text-muted-foreground">
            <li>All people, projects and documents are fictional.</li>
            <li>There is no backend. Changes are saved in this browser only.</li>
            <li>Use the role switcher to see what each role can do.</li>
            <li>The AI assistant and assignment generator are simulated.</li>
            <li>Press ⌘K (Ctrl+K) anywhere to search.</li>
          </ul>
        </DialogContent>
      </Dialog>
    </>
  );
}
