"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { BookOpenText, Clock, FolderKanban, GraduationCap, Lock, Mail, MapPin, Phone, CalendarDays, ListTodo } from "lucide-react";
import { EmptyState, Section } from "@/components/common/page";
import { NotFoundState } from "@/components/common/not-found";
import { PersonAvatar, PersonChip } from "@/components/common/person";
import { PROJECT_STATUS, StatusPill } from "@/components/common/status";
import { TaskRow } from "@/components/dashboard/my-tasks";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { LOCATION_TZ } from "@/data/people";
import { formatDate, now } from "@/lib/dates";
import { ROLE_LABEL } from "@/lib/permissions";
import { useAcademy } from "@/lib/services/academy";
import { fullName, useViewer } from "@/lib/services/core";
import { useKnowledge } from "@/lib/services/knowledge";
import { usePeople } from "@/lib/services/people";
import { useProjects, useTasks } from "@/lib/services/projects";

function localTime(location: keyof typeof LOCATION_TZ) {
  return new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: LOCATION_TZ[location] }).format(now());
}

export function ProfileView() {
  const { id } = useParams<{ id: string }>();
  const viewer = useViewer();
  const people = usePeople();
  const projects = useProjects();
  const tasks = useTasks();
  const academy = useAcademy();
  const kb = useKnowledge();
  const person = people.get(id);

  if (!person) return <NotFoundState title="Person not found" description="This profile does not exist or has been removed." backHref="/people" backLabel="Back to directory" />;

  const isMe = person.id === viewer.user.id;
  const manager = people.get(person.managerId);
  const reports = people.directReports(person.id);
  const teams = people.teamsOf(person.id);
  const myProjects = projects.forEmployee(person.id);
  const personTasks = tasks.forEmployee(person.id).filter((t) => !t.done);
  const enrolments = academy.enrolmentsFor(person.id);
  const articles = kb.byAuthor(person.id);
  const chain = people.chain(person.id).reverse();

  return (
    <div>
      <Breadcrumb className="mb-4">
        <BreadcrumbList>
          <BreadcrumbItem><BreadcrumbLink asChild><Link href="/people">People</Link></BreadcrumbLink></BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem><BreadcrumbPage>{fullName(person)}</BreadcrumbPage></BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <div className="mb-6 flex flex-col gap-5 rounded-xl border bg-card p-5 sm:flex-row sm:items-center sm:p-6">
        <PersonAvatar person={person} size="xl" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-semibold tracking-tight">{fullName(person)}</h1>
            {isMe && <StatusPill dot={false}>You</StatusPill>}
            {person.status === "onboarding" && <StatusPill tone="info">Onboarding</StatusPill>}
            {person.status === "suspended" && <StatusPill tone="danger">Suspended</StatusPill>}
          </div>
          <p className="mt-0.5 text-muted-foreground">{person.title} · {people.department(person.departmentId)?.name}</p>
          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-muted-foreground">
            <span className="flex items-center gap-1.5"><MapPin className="size-4" /> {people.locationLabel(person.location)}</span>
            <span className="flex items-center gap-1.5"><Clock className="size-4" /> {localTime(person.location)} local time</span>
            <span className="flex items-center gap-1.5"><CalendarDays className="size-4" /> Joined {formatDate(person.startDate, "MMMM yyyy")}</span>
          </div>
        </div>
        <div className="flex flex-wrap gap-2 sm:flex-col">
          <Button asChild>
            <a href={`mailto:${person.email}`}><Mail /> Email</a>
          </Button>
          {isMe && viewer.can("hr.view") && (
            <Button variant="outline" asChild><Link href="/hr">My HR</Link></Button>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Section title="About">
            <p className="text-sm leading-6">{person.bio}</p>
            <dl className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <dt className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Skills</dt>
                <dd className="mt-2 flex flex-wrap gap-1.5">{person.skills.map((s) => <span key={s} className="rounded-md border px-2 py-0.5 text-xs">{s}</span>)}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Languages</dt>
                <dd className="mt-2 flex flex-wrap gap-1.5">{person.languages.map((s) => <span key={s} className="rounded-md border px-2 py-0.5 text-xs">{s}</span>)}</dd>
              </div>
            </dl>
          </Section>

          <Section title="Projects" description={`${myProjects.length} active or recent`} action={<FolderKanban className="size-4 text-muted-foreground" />}>
            {myProjects.length === 0 ? (
              <EmptyState icon={FolderKanban} title="No projects" description="Not allocated to any project you can see." className="py-8" />
            ) : (
              <ul className="divide-y">
                {myProjects.map((p) => {
                  const alloc = p.allocation.find((a) => a.employeeId === person.id);
                  return (
                    <li key={p.id} className="flex items-center gap-3 py-3">
                      <div className="min-w-0 flex-1">
                        <Link href={`/projects/${p.id}`} className="font-medium hover:underline">{p.name}</Link>
                        <p className="truncate text-sm text-muted-foreground">{alloc ? `${alloc.role} · ${alloc.percent}%` : "Owner"} · {p.client}</p>
                      </div>
                      <StatusPill tone={PROJECT_STATUS[p.status].tone}>{PROJECT_STATUS[p.status].label}</StatusPill>
                    </li>
                  );
                })}
              </ul>
            )}
          </Section>

          <Section title="Open tasks" action={<ListTodo className="size-4 text-muted-foreground" />}>
            {personTasks.length === 0 ? (
              <EmptyState icon={ListTodo} title="No open tasks" className="py-8" />
            ) : (
              <ul className="divide-y">
                {personTasks.map((t) => <TaskRow key={t.id} task={t} onToggle={isMe ? () => tasks.toggle(t.id) : undefined} />)}
              </ul>
            )}
          </Section>

          <Section title="Training" action={<GraduationCap className="size-4 text-muted-foreground" />}>
            {enrolments.length === 0 ? (
              <EmptyState icon={GraduationCap} title="No training yet" className="py-8" />
            ) : (
              <ul className="space-y-4">
                {enrolments.map((e) => {
                  const p = academy.get(e.programmeId);
                  if (!p) return null;
                  const progress = academy.progress(p, e);
                  return (
                    <li key={p.id}>
                      <div className="mb-1.5 flex items-baseline justify-between gap-3 text-sm">
                        <Link href={`/academy/${p.id}`} className="truncate font-medium hover:underline">{p.title}</Link>
                        <span className="shrink-0 tabular-nums text-muted-foreground">{progress === 100 ? "Completed" : `${progress}%`}</span>
                      </div>
                      <Progress value={progress} aria-label={`${p.title} progress`} />
                    </li>
                  );
                })}
              </ul>
            )}
          </Section>
        </div>

        <div className="space-y-6">
          <Section title="Contact">
            <dl className="space-y-3 text-sm">
              <div className="flex items-center gap-3">
                <Mail className="size-4 text-muted-foreground" />
                <dd><a className="hover:underline" href={`mailto:${person.email}`}>{person.email}</a></dd>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="size-4 text-muted-foreground" />
                <dd>{people.canContact || isMe ? person.phone : <span className="flex items-center gap-1.5 text-muted-foreground"><Lock className="size-3.5" /> Hidden for your role</span>}</dd>
              </div>
              <div className="flex items-center gap-3">
                <span className="w-4 text-center text-xs text-muted-foreground">@</span>
                <dd>Access role: {ROLE_LABEL[person.role]}</dd>
              </div>
            </dl>
          </Section>

          <Section title="Reporting line">
            {chain.length === 0 && !reports.length ? (
              <p className="text-sm text-muted-foreground">Top of the organisation.</p>
            ) : (
              <div className="space-y-4">
                {chain.length > 0 && (
                  <ol className="space-y-2">
                    {chain.map((m) => (
                      <li key={m.id}><PersonChip person={m} /></li>
                    ))}
                  </ol>
                )}
                {manager && <p className="text-xs text-muted-foreground">Reports to {fullName(manager)}</p>}
                {reports.length > 0 && (
                  <div>
                    <p className="mb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">Direct reports ({reports.length})</p>
                    <ul className="space-y-2">{reports.map((r) => <li key={r.id}><PersonChip person={r} /></li>)}</ul>
                  </div>
                )}
              </div>
            )}
            <Button variant="link" className="mt-3 h-auto px-0" asChild><Link href={`/people/org-chart#${person.id}`}>View in organisation chart</Link></Button>
          </Section>

          <Section title="Teams">
            {teams.length === 0 ? (
              <p className="text-sm text-muted-foreground">Not part of a team.</p>
            ) : (
              <ul className="space-y-3">
                {teams.map((t) => (
                  <li key={t.id}>
                    <Link href={`/people/teams#${t.id}`} className="font-medium hover:underline">{t.name}</Link>
                    <p className="text-sm text-muted-foreground">{t.leadId === person.id ? "Team lead" : "Member"} · {t.memberIds.length} people</p>
                  </li>
                ))}
              </ul>
            )}
          </Section>

          {articles.length > 0 && (
            <Section title="Knowledge base articles" action={<BookOpenText className="size-4 text-muted-foreground" />}>
              <ul className="space-y-2 text-sm">
                {articles.map((a) => <li key={a.slug}><Link href={`/knowledge/${a.slug}`} className="hover:underline">{a.title}</Link></li>)}
              </ul>
            </Section>
          )}
        </div>
      </div>
    </div>
  );
}
