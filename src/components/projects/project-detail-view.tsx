"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { BookOpenText, CheckCircle2, Circle, FileText, FolderGit2, KanbanSquare, Lock, Target } from "lucide-react";
import { toast } from "sonner";
import { AccessDenied } from "@/components/shell/access-denied";
import { EmptyState, Section, StatCard } from "@/components/common/page";
import { NotFoundState } from "@/components/common/not-found";
import { PersonChip } from "@/components/common/person";
import { PROJECT_STATUS, StatusPill, Tag } from "@/components/common/status";
import { TaskRow } from "@/components/dashboard/my-tasks";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import { Progress } from "@/components/ui/progress";
import { daysUntil, formatDate } from "@/lib/dates";
import { useViewer } from "@/lib/services/core";
import { usePeople } from "@/lib/services/people";
import { useProjects, useTasks } from "@/lib/services/projects";
import { cn } from "@/lib/utils";

const RESOURCE_ICON = { doc: FileText, article: BookOpenText, repo: FolderGit2, board: KanbanSquare };

export function ProjectDetailView() {
  const { id } = useParams<{ id: string }>();
  const projects = useProjects();
  const people = usePeople();
  const tasks = useTasks();
  const viewer = useViewer();
  const project = projects.get(id);

  if (project === undefined) return <NotFoundState title="Project not found" description="This project does not exist or has been archived." backHref="/projects" backLabel="All projects" />;
  if (project === "denied") return <AccessDenied permission="projects.confidential" />;

  const st = PROJECT_STATUS[project.status];
  const done = project.milestones.filter((m) => m.done).length;
  const projectTasks = tasks.forProject(project.id);
  const daysLeft = daysUntil(project.endDate);
  const totalFte = project.allocation.reduce((n, a) => n + a.percent, 0) / 100;

  return (
    <div>
      <Breadcrumb className="mb-4">
        <BreadcrumbList>
          <BreadcrumbItem><BreadcrumbLink asChild><Link href="/projects">Projects</Link></BreadcrumbLink></BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem><BreadcrumbPage>{project.name}</BreadcrumbPage></BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <p className="font-mono text-xs tracking-wider text-muted-foreground">{project.code} · {project.client}</p>
          <h1 className="mt-1 flex items-center gap-2 text-3xl font-semibold tracking-tight">
            {project.name}
            {project.confidential && <Lock className="size-5" aria-label="Confidential" />}
          </h1>
          <p className="mt-2 max-w-2xl text-muted-foreground">{project.summary}</p>
          <div className="mt-3 flex flex-wrap gap-1.5">{project.tags.map((t) => <Tag key={t}>{t}</Tag>)}</div>
        </div>
        <StatusPill tone={st.tone} className="h-7 px-3 text-sm">{st.label}</StatusPill>
      </div>

      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Progress" value={`${project.progress}%`} hint={`${done} of ${project.milestones.length} milestones`} />
        <StatCard label="Timeline" value={formatDate(project.endDate, "d MMM")} hint={project.status === "completed" ? "Delivered" : daysLeft >= 0 ? `${daysLeft} days left` : `${-daysLeft} days over`} />
        <StatCard label="Team" value={`${project.allocation.length} people`} hint={`${totalFte.toFixed(1)} FTE allocated`} />
        <StatCard
          label="Budget"
          value={projects.canConfidential ? project.budget : <span className="flex items-center gap-1.5 text-base text-muted-foreground"><Lock className="size-4" /> Restricted</span>}
          hint={projects.canConfidential ? "Visible to managers and admins" : "Managers and admins only"}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Section title="Overview">
            <p className="text-sm leading-6">{project.description}</p>
            <h3 className="mt-6 mb-3 flex items-center gap-2 text-sm font-semibold"><Target className="size-4" /> Objectives</h3>
            <ul className="space-y-2">
              {project.objectives.map((o) => (
                <li key={o} className="flex gap-3 text-sm"><span className="mt-2 size-1.5 shrink-0 rounded-full bg-foreground" aria-hidden />{o}</li>
              ))}
            </ul>
          </Section>

          <Section
            title="Milestones"
            description={projects.canEdit ? "Tick a milestone to mark it complete." : `${done} of ${project.milestones.length} complete`}
          >
            <ol className="relative space-y-0">
              {project.milestones.map((m, i) => {
                const overdue = !m.done && daysUntil(m.due) < 0;
                const Icon = m.done ? CheckCircle2 : Circle;
                return (
                  <li key={m.id} className="relative flex gap-4 pb-5 last:pb-0">
                    {i < project.milestones.length - 1 && <span className="absolute top-6 bottom-0 left-[11px] w-px bg-border" aria-hidden />}
                    {projects.canEdit ? (
                      <button
                        type="button"
                        onClick={() => {
                          projects.toggleMilestone(project.id, m.id);
                          toast.success(m.done ? "Milestone reopened" : "Milestone completed", { description: m.title });
                        }}
                        className="relative z-10 rounded-full bg-card outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        aria-label={`${m.done ? "Reopen" : "Complete"} milestone: ${m.title}`}
                      >
                        <Icon className={cn("size-6", m.done ? "fill-foreground text-card" : "text-muted-foreground")} />
                      </button>
                    ) : (
                      <Icon className={cn("relative z-10 size-6 shrink-0 bg-card", m.done ? "fill-foreground text-card" : "text-muted-foreground")} aria-hidden />
                    )}
                    <div className="min-w-0 pt-0.5">
                      <p className={cn("text-sm font-medium", m.done && "text-muted-foreground")}>{m.title}</p>
                      <p className={cn("text-xs text-muted-foreground", overdue && "font-medium text-danger")}>
                        {formatDate(m.due)}{overdue ? " · overdue" : m.done ? " · done" : ""}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </Section>

          <Section title="Tasks" description="Open work linked to this project.">
            {projectTasks.length === 0 ? (
              <EmptyState icon={CheckCircle2} title="No linked tasks" description="Tasks added with this project selected appear here." className="py-8" />
            ) : (
              <ul className="divide-y">
                {projectTasks.map((t) => (
                  <TaskRow
                    key={t.id}
                    task={t}
                    showProject={false}
                    onToggle={t.assigneeId === viewer.user.id ? () => tasks.toggle(t.id) : undefined}
                    trailing={<Link href={`/people/${t.assigneeId}`} className="shrink-0 pt-0.5 text-xs text-muted-foreground hover:underline">{people.name(t.assigneeId)}</Link>}
                  />
                ))}
              </ul>
            )}
          </Section>
        </div>

        <div className="space-y-6">
          <Section title="Owner">
            <PersonChip person={people.get(project.ownerId)} />
            <p className="mt-3 text-xs text-muted-foreground">{formatDate(project.startDate)} – {formatDate(project.endDate)}</p>
          </Section>
          <Section title="Team allocation">
            <ul className="space-y-4">
              {project.allocation.map((a) => (
                <li key={a.employeeId}>
                  <div className="flex items-center justify-between gap-3">
                    <PersonChip person={people.get(a.employeeId)} subtitle={a.role} />
                    <span className="shrink-0 text-sm tabular-nums text-muted-foreground">{a.percent}%</span>
                  </div>
                  <Progress value={a.percent} className="mt-2 h-1" aria-label={`${people.name(a.employeeId)} allocation`} />
                </li>
              ))}
            </ul>
          </Section>
          <Section title="Resources">
            <ul className="space-y-1">
              {project.resources.map((r) => {
                const Icon = RESOURCE_ICON[r.kind];
                return (
                  <li key={r.href + r.label}>
                    <Link href={r.href} className="-mx-2 flex items-center gap-3 rounded-md px-2 py-2 text-sm outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring">
                      <Icon className="size-4 shrink-0 text-muted-foreground" />
                      <span className="truncate">{r.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </Section>
        </div>
      </div>
    </div>
  );
}
