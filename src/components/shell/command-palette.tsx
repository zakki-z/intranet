"use client";

import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { BookOpenText, FileText, GraduationCap, KanbanSquare, Moon, RotateCcw, Sun, User, UserCog } from "lucide-react";
import { toast } from "sonner";
import {
  Command, CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandSeparator, CommandShortcut,
} from "@/components/ui/command";
import { ROLE_LABEL } from "@/lib/permissions";
import { fullName, useViewer } from "@/lib/services/core";
import { useSearchIndex, type SearchKind } from "@/lib/services/search";
import { useSession } from "@/lib/services/session";
import { NAV_GROUPS } from "./nav";

const KIND_META: Record<SearchKind, { heading: string; icon: typeof User; limit: number }> = {
  person: { heading: "People", icon: User, limit: 25 },
  project: { heading: "Projects", icon: KanbanSquare, limit: 10 },
  article: { heading: "Knowledge Base", icon: BookOpenText, limit: 25 },
  document: { heading: "Documents", icon: FileText, limit: 60 },
  programme: { heading: "Academy", icon: GraduationCap, limit: 10 },
};

/** Every typed word must start a word in the item's text or keywords. */
function matchWords(value: string, search: string, keywords?: string[]) {
  const hay = ` ${[value, ...(keywords ?? [])].join(" ").toLowerCase().replace(/[^a-z0-9]+/g, " ")}`;
  const words = search.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
  return words.every((w) => hay.includes(` ${w}`)) ? 1 : 0;
}

export function CommandPalette({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const router = useRouter();
  const viewer = useViewer();
  const index = useSearchIndex();
  const { personas, switchTo, resetDemo } = useSession();
  const { resolvedTheme, setTheme } = useTheme();

  const go = (href: string) => {
    onOpenChange(false);
    router.push(href);
  };
  const run = (fn: () => void) => {
    onOpenChange(false);
    fn();
  };

  const pages = NAV_GROUPS.flatMap((g) => g.items).filter((i) => viewer.can(i.permission));
  const kinds = Object.keys(KIND_META) as SearchKind[];

  return (
    <CommandDialog open={open} onOpenChange={onOpenChange} title="Search penrose" description="Search pages, people, projects, articles and files" className="sm:max-w-2xl">
      <Command filter={matchWords}>
        <CommandInput placeholder="Search people, projects, articles, files…" />
        <CommandList className="max-h-[60vh]">
          <CommandEmpty>No results. Try a name, a project or a topic like Redis.</CommandEmpty>
          <CommandGroup heading="Pages">
            {pages.map((p) => (
              <CommandItem key={p.href} value={`page ${p.label}`} onSelect={() => go(p.href)}>
                <p.icon />
                {p.label}
              </CommandItem>
            ))}
          </CommandGroup>
          {kinds.map((kind) => {
            const items = index.filter((d) => d.kind === kind).slice(0, KIND_META[kind].limit);
            if (!items.length) return null;
            const Icon = KIND_META[kind].icon;
            return (
              <CommandGroup key={kind} heading={KIND_META[kind].heading}>
                {items.map((d) => (
                  <CommandItem key={`${kind}-${d.id}`} value={`${kind} ${d.title} ${d.subtitle} ${d.id}`} keywords={d.keywords} onSelect={() => go(d.href)}>
                    <Icon />
                    <span className="truncate">{d.title}</span>
                    <span className="ml-auto truncate pl-3 text-xs text-muted-foreground">{d.subtitle}</span>
                  </CommandItem>
                ))}
              </CommandGroup>
            );
          })}
          <CommandSeparator />
          <CommandGroup heading="Actions">
            <CommandItem value="action toggle theme dark light mode" onSelect={() => run(() => setTheme(resolvedTheme === "dark" ? "light" : "dark"))}>
              {resolvedTheme === "dark" ? <Sun /> : <Moon />}
              Switch to {resolvedTheme === "dark" ? "light" : "dark"} mode
            </CommandItem>
            {personas.map(({ role, person }) =>
              person && person.id !== viewer.user.id ? (
                <CommandItem key={role} value={`action switch role ${ROLE_LABEL[role]} ${fullName(person)}`} onSelect={() => run(() => { switchTo(person.id); toast.success(`Now viewing as ${fullName(person)} (${ROLE_LABEL[role]})`); })}>
                  <UserCog />
                  Switch role to {ROLE_LABEL[role]}
                  <CommandShortcut>{fullName(person)}</CommandShortcut>
                </CommandItem>
              ) : null,
            )}
            <CommandItem value="action reset demo data" onSelect={() => run(() => { resetDemo(); toast.success("Demo data reset"); })}>
              <RotateCcw />
              Reset demo data
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </Command>
    </CommandDialog>
  );
}
