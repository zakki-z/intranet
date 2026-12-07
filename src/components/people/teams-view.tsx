"use client";

import Link from "next/link";
import { PageHeader } from "@/components/common/page";
import { PersonAvatar } from "@/components/common/person";
import { fullName } from "@/lib/services/core";
import { usePeople } from "@/lib/services/people";
import { PeopleNav } from "./people-nav";

export function TeamsView() {
  const people = usePeople();
  return (
    <div>
      <PageHeader title="People & Teams" description={`${people.teams.length} cross-functional teams and ${people.departments.length} departments.`} />
      <PeopleNav />
      <h2 className="mb-3 text-sm font-semibold uppercase tracking-[0.16em] text-muted-foreground">Teams</h2>
      <ul className="mb-10 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {people.teams.map((t) => {
          const members = t.memberIds.map((id) => people.get(id)).filter((e) => e !== undefined);
          const sites = new Set(members.map((m) => m.location));
          return (
            <li key={t.id} id={t.id} className="scroll-mt-24 rounded-xl border bg-card p-5">
              <div className="flex items-start justify-between gap-3">
                <h3 className="font-semibold">{t.name}</h3>
                <span className="text-xs text-muted-foreground">{sites.size === 2 ? "Both studios" : sites.has("brighton") ? "Brighton" : "Oujda"}</span>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">{t.description}</p>
              <p className="mt-4 text-xs font-medium uppercase tracking-wider text-muted-foreground">Lead</p>
              <Link href={`/people/${t.leadId}`} className="mt-1 inline-block text-sm font-medium hover:underline">{people.name(t.leadId)}</Link>
              <ul className="mt-4 space-y-2">
                {members.map((m) => (
                  <li key={m.id}>
                    <Link href={`/people/${m.id}`} className="flex items-center gap-2.5 text-sm hover:underline">
                      <PersonAvatar person={m} size="xs" />
                      <span className="truncate">{fullName(m)}</span>
                      <span className="ml-auto truncate pl-2 text-xs text-muted-foreground">{m.title}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </li>
          );
        })}
      </ul>
      <h2 className="mb-3 text-sm font-semibold uppercase tracking-[0.16em] text-muted-foreground">Departments</h2>
      <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {people.departments.map((d) => {
          const count = people.all.filter((e) => e.departmentId === d.id).length;
          return (
            <li key={d.id} className="rounded-xl border bg-card p-5">
              <div className="flex items-baseline justify-between">
                <h3 className="font-semibold">{d.name}</h3>
                <span className="text-sm tabular-nums text-muted-foreground">{count} {count === 1 ? "person" : "people"}</span>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">{d.description}</p>
              <p className="mt-3 text-sm">Head: <Link href={`/people/${d.headId}`} className="font-medium hover:underline">{people.name(d.headId)}</Link></p>
              <Link href={`/people?department=${d.id}`} className="mt-1 inline-block text-sm text-muted-foreground hover:text-foreground hover:underline">
                See people
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
