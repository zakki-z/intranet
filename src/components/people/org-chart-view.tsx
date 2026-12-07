"use client";

import Link from "next/link";
import { useState } from "react";
import { ChevronDown, ChevronRight, Minus, Plus } from "lucide-react";
import { PageHeader } from "@/components/common/page";
import { PersonAvatar } from "@/components/common/person";
import { Button } from "@/components/ui/button";
import type { Employee } from "@/data/types";
import { fullName, useViewer } from "@/lib/services/core";
import { usePeople } from "@/lib/services/people";
import { cn } from "@/lib/utils";
import { PeopleNav } from "./people-nav";

export function OrgChartView() {
  const people = usePeople();
  const viewer = useViewer();
  const roots = people.roots();
  const managers = people.all.filter((e) => people.directReports(e.id).length > 0).map((e) => e.id);
  const [open, setOpen] = useState<Set<string>>(() => new Set(managers));

  const toggle = (id: string) =>
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  return (
    <div>
      <PageHeader
        title="People & Teams"
        description="Who reports to whom across both studios. Numbers show the size of each reporting line."
        actions={
          <>
            <Button variant="outline" size="sm" onClick={() => setOpen(new Set(managers))}><Plus /> Expand all</Button>
            <Button variant="outline" size="sm" onClick={() => setOpen(new Set(roots.map((r) => r.id)))}><Minus /> Collapse</Button>
          </>
        }
      />
      <PeopleNav />
      <div className="overflow-x-auto rounded-xl border bg-card/50 p-4 sm:p-6">
        <ul className="space-y-2">
          {roots.map((r) => <OrgNode key={r.id} person={r} depth={0} open={open} toggle={toggle} viewerId={viewer.user.id} />)}
        </ul>
      </div>
    </div>
  );
}

type People = ReturnType<typeof usePeople>;

function OrgNode({ person, depth, open, toggle, viewerId }: { person: Employee; depth: number; open: Set<string>; toggle: (id: string) => void; viewerId: string }) {
  const people: People = usePeople();
  const reports = people.directReports(person.id);
  const expanded = open.has(person.id);
  const me = person.id === viewerId;
  return (
    <li id={person.id} className="relative scroll-mt-24">
      <div className={cn("relative flex items-center gap-2", depth > 0 && "before:absolute before:top-1/2 before:-left-5 before:h-px before:w-5 before:bg-border")}>
        {reports.length > 0 ? (
          <Button variant="ghost" size="icon-xs" onClick={() => toggle(person.id)} aria-expanded={expanded} aria-label={`${expanded ? "Collapse" : "Expand"} ${fullName(person)}'s reports`}>
            {expanded ? <ChevronDown /> : <ChevronRight />}
          </Button>
        ) : (
          <span className="size-6" />
        )}
        <Link
          href={`/people/${person.id}`}
          className={cn(
            "flex min-w-0 flex-1 items-center gap-3 rounded-lg border bg-card px-3 py-2 outline-none transition-colors hover:border-foreground/40 focus-visible:ring-2 focus-visible:ring-ring sm:max-w-md",
            me && "border-foreground",
          )}
        >
          <PersonAvatar person={person} size="sm" />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-medium">{fullName(person)}{me && <span className="font-normal text-muted-foreground"> (you)</span>}</span>
            <span className="block truncate text-xs text-muted-foreground">{person.title} · {person.location === "brighton" ? "Brighton" : "Oujda"}</span>
          </span>
          {reports.length > 0 && <span className="shrink-0 rounded-full bg-muted px-2 text-xs tabular-nums text-muted-foreground">{people.reportingLine(person.id).length}</span>}
        </Link>
      </div>
      {reports.length > 0 && expanded && (
        <ul className="relative mt-2 ml-3 space-y-2 border-l pl-5">
          {reports.map((r) => <OrgNode key={r.id} person={r} depth={depth + 1} open={open} toggle={toggle} viewerId={viewerId} />)}
        </ul>
      )}
    </li>
  );
}
