"use client";

import Link from "next/link";
import { useState } from "react";
import { CalendarRange, FolderSearch, Lock } from "lucide-react";
import { EmptyState, PageHeader } from "@/components/common/page";
import { AvatarStack } from "@/components/common/person";
import { PROJECT_STATUS, StatusPill, Tag } from "@/components/common/status";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import type { ProjectStatus } from "@/data/types";
import { formatDate } from "@/lib/dates";
import { useViewer } from "@/lib/services/core";
import { usePeople } from "@/lib/services/people";
import { useProjects } from "@/lib/services/projects";
import { cn } from "@/lib/utils";

const FILTERS: (ProjectStatus | "all")[] = ["all", "active", "at-risk", "planning", "on-hold", "completed"];

export function ProjectsView() {
  const projects = useProjects();
  const people = usePeople();
  const viewer = useViewer();
  const [status, setStatus] = useState<ProjectStatus | "all">("all");
  const [query, setQuery] = useState("");
  const [mine, setMine] = useState(false);

  const q = query.trim().toLowerCase();
  const list = projects.list
    .filter((p) => status === "all" || p.status === status)
    .filter((p) => !mine || p.ownerId === viewer.user.id || p.allocation.some((a) => a.employeeId === viewer.user.id))
    .filter((p) => !q || [p.name, p.client, p.summary, ...p.tags].join(" ").toLowerCase().includes(q));

  return (
    <div>
      <PageHeader title="Projects" description="Client and internal work across both studios: objectives, status, people and milestones." />

      <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="-mx-1 flex gap-1 overflow-x-auto px-1" role="tablist" aria-label="Filter by status">
          {FILTERS.map((f) => {
            const count = f === "all" ? projects.list.length : projects.list.filter((p) => p.status === f).length;
            return (
              <button
                key={f}
                role="tab"
                aria-selected={status === f}
                onClick={() => setStatus(f)}
                className={cn(
                  "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border px-3 text-sm outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring",
                  status === f ? "border-foreground bg-foreground text-background" : "bg-card text-muted-foreground hover:text-foreground",
                )}
              >
                {f === "all" ? "All" : PROJECT_STATUS[f].label}
                <span className="tabular-nums opacity-70">{count}</span>
              </button>
            );
          })}
        </div>
        <div className="flex items-center gap-4 lg:ml-auto">
          <div className="flex items-center gap-2">
            <Switch id="mine" checked={mine} onCheckedChange={setMine} />
            <Label htmlFor="mine" className="whitespace-nowrap">My projects</Label>
          </div>
          <label htmlFor="project-search" className="sr-only">Search projects</label>
          <Input id="project-search" placeholder="Search projects…" value={query} onChange={(e) => setQuery(e.target.value)} className="h-9 lg:w-64" />
        </div>
      </div>

      {list.length === 0 ? (
        <EmptyState icon={FolderSearch} title="No projects match" description="Try another status or clear the search." />
      ) : (
        <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {list.map((p) => {
            const st = PROJECT_STATUS[p.status];
            const next = p.milestones.find((m) => !m.done);
            return (
              <li key={p.id}>
                <Link href={`/projects/${p.id}`} className="group flex h-full flex-col rounded-xl border bg-card p-5 outline-none transition-colors hover:border-foreground/30 focus-visible:ring-2 focus-visible:ring-ring">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-mono text-[0.7rem] tracking-wider text-muted-foreground">{p.code}</p>
                      <h2 className="flex items-center gap-1.5 text-lg font-semibold tracking-tight group-hover:underline">
                        {p.name}
                        {p.confidential && <Lock className="size-3.5" aria-label="Confidential" />}
                      </h2>
                      <p className="truncate text-sm text-muted-foreground">{p.client}</p>
                    </div>
                    <StatusPill tone={st.tone}>{st.label}</StatusPill>
                  </div>
                  <p className="mt-3 line-clamp-2 text-sm">{p.summary}</p>
                  <div className="mt-4">
                    <div className="mb-1.5 flex justify-between text-xs text-muted-foreground">
                      <span>Progress</span>
                      <span className="tabular-nums">{p.progress}%</span>
                    </div>
                    <Progress value={p.progress} aria-label={`${p.name} progress`} />
                  </div>
                  <div className="mt-auto flex items-center justify-between gap-3 pt-5 text-xs text-muted-foreground">
                    <AvatarStack people={p.allocation.map((a) => people.get(a.employeeId))} />
                    <span className="flex items-center gap-1.5 truncate">
                      <CalendarRange className="size-3.5 shrink-0" />
                      {next ? <span className="truncate">Next: {next.title} · {formatDate(next.due, "d MMM")}</span> : `Ended ${formatDate(p.endDate, "MMM yyyy")}`}
                    </span>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-1">{p.tags.map((t) => <Tag key={t}>{t}</Tag>)}</div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
      {projects.hiddenCount > 0 && (
        <p className="mt-6 flex items-center gap-2 text-sm text-muted-foreground">
          <Lock className="size-4" /> {projects.hiddenCount} confidential project{projects.hiddenCount === 1 ? " is" : "s are"} hidden for your role.
        </p>
      )}
    </div>
  );
}
