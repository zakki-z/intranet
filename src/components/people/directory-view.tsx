"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { LayoutGrid, List, Mail, MapPin, SearchX } from "lucide-react";
import { EmptyState, PageHeader } from "@/components/common/page";
import { PersonAvatar } from "@/components/common/person";
import { StatusPill } from "@/components/common/status";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { Location } from "@/data/types";
import { ROLE_LABEL } from "@/lib/permissions";
import { fullName } from "@/lib/services/core";
import { usePeople } from "@/lib/services/people";
import { PeopleNav } from "./people-nav";

export function DirectoryView() {
  const people = usePeople();
  const [query, setQuery] = useState("");
  const params = useSearchParams();
  const [dept, setDept] = useState(params.get("department") ?? "all");
  const [location, setLocation] = useState<Location | "all">("all");
  const [team, setTeam] = useState("all");
  const [view, setView] = useState<"grid" | "list">("grid");

  const results = people.filter({ query, departmentId: dept === "all" ? undefined : dept, location, teamId: team === "all" ? undefined : team });
  const filtered = query || dept !== "all" || location !== "all" || team !== "all";
  const counts = { brighton: people.all.filter((e) => e.location === "brighton").length, oujda: people.all.filter((e) => e.location === "oujda").length };

  return (
    <div>
      <PageHeader
        title="People & Teams"
        description={`${people.all.length} people across Brighton (${counts.brighton}) and Oujda (${counts.oujda}).`}
      />
      <PeopleNav />
      <div className="mb-4 flex flex-col gap-2 lg:flex-row">
        <label htmlFor="people-search" className="sr-only">Search people</label>
        <Input id="people-search" placeholder="Search by name, role, skill or language…" value={query} onChange={(e) => setQuery(e.target.value)} className="h-9 lg:max-w-sm" />
        <div className="flex flex-wrap gap-2">
          <Select value={dept} onValueChange={setDept}>
            <SelectTrigger className="h-9 w-44" aria-label="Department"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All departments</SelectItem>
              {people.departments.map((d) => <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={location} onValueChange={(v) => setLocation(v as Location | "all")}>
            <SelectTrigger className="h-9 w-36" aria-label="Location"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All locations</SelectItem>
              <SelectItem value="brighton">Brighton</SelectItem>
              <SelectItem value="oujda">Oujda</SelectItem>
            </SelectContent>
          </Select>
          <Select value={team} onValueChange={setTeam}>
            <SelectTrigger className="h-9 w-44" aria-label="Team"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All teams</SelectItem>
              {people.teams.map((t) => <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>)}
            </SelectContent>
          </Select>
          {filtered && (
            <Button variant="ghost" className="h-9" onClick={() => { setQuery(""); setDept("all"); setLocation("all"); setTeam("all"); }}>
              Clear
            </Button>
          )}
        </div>
        <div className="flex items-center gap-1 lg:ml-auto" role="group" aria-label="View">
          <Button variant={view === "grid" ? "secondary" : "ghost"} size="icon" className="size-9" aria-label="Grid view" aria-pressed={view === "grid"} onClick={() => setView("grid")}><LayoutGrid /></Button>
          <Button variant={view === "list" ? "secondary" : "ghost"} size="icon" className="size-9" aria-label="List view" aria-pressed={view === "list"} onClick={() => setView("list")}><List /></Button>
        </div>
      </div>
      <p className="mb-3 text-sm text-muted-foreground" aria-live="polite">{results.length} {results.length === 1 ? "person" : "people"}</p>

      {results.length === 0 ? (
        <EmptyState icon={SearchX} title="No one matches those filters" description="Try a different name or skill, or clear the filters." />
      ) : view === "grid" ? (
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {results.map((e) => (
            <li key={e.id}>
              <Link href={`/people/${e.id}`} className="group flex h-full gap-4 rounded-xl border bg-card p-4 outline-none transition-colors hover:border-foreground/30 focus-visible:ring-2 focus-visible:ring-ring">
                <PersonAvatar person={e} size="md" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <p className="truncate font-medium group-hover:underline">{fullName(e)}</p>
                    {e.status === "onboarding" && <StatusPill tone="info" dot={false}>New</StatusPill>}
                    {e.status === "suspended" && <StatusPill tone="danger" dot={false}>Suspended</StatusPill>}
                  </div>
                  <p className="truncate text-sm text-muted-foreground">{e.title}</p>
                  <p className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
                    <MapPin className="size-3" /> {e.location === "brighton" ? "Brighton" : "Oujda"} · {people.department(e.departmentId)?.name}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1">
                    {e.skills.slice(0, 3).map((s) => <span key={s} className="rounded bg-muted px-1.5 py-0.5 text-[0.7rem] text-muted-foreground">{s}</span>)}
                  </div>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div className="overflow-hidden rounded-xl border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead className="hidden md:table-cell">Department</TableHead>
                <TableHead className="hidden sm:table-cell">Location</TableHead>
                <TableHead className="hidden lg:table-cell">Manager</TableHead>
                <TableHead className="hidden xl:table-cell">Role</TableHead>
                <TableHead className="text-right">Contact</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {results.map((e) => (
                <TableRow key={e.id}>
                  <TableCell>
                    <Link href={`/people/${e.id}`} className="flex items-center gap-3 hover:underline">
                      <PersonAvatar person={e} size="sm" />
                      <span className="min-w-0">
                        <span className="block font-medium">{fullName(e)}</span>
                        <span className="block text-xs text-muted-foreground">{e.title}</span>
                      </span>
                    </Link>
                  </TableCell>
                  <TableCell className="hidden md:table-cell">{people.department(e.departmentId)?.name}</TableCell>
                  <TableCell className="hidden sm:table-cell">{e.location === "brighton" ? "Brighton" : "Oujda"}</TableCell>
                  <TableCell className="hidden lg:table-cell">{e.managerId ? <Link href={`/people/${e.managerId}`} className="hover:underline">{people.name(e.managerId)}</Link> : "—"}</TableCell>
                  <TableCell className="hidden xl:table-cell">{ROLE_LABEL[e.role]}</TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon-sm" asChild>
                      <a href={`mailto:${e.email}`} aria-label={`Email ${fullName(e)}`}><Mail /></a>
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
