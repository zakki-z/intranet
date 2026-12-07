"use client";

import { LOCATION_LABEL } from "@/data/people";
import type { Employee, Location } from "@/data/types";
import { getContent } from "./content";
import { fullName, reportingLine, useDemo } from "./core";

export interface PeopleFilter {
  query?: string;
  departmentId?: string;
  location?: Location | "all";
  teamId?: string;
}

export function usePeople() {
  const { db, viewer } = useDemo();
  const { teams } = getContent();
  const employees = db.employees;
  const byId = new Map(employees.map((e) => [e.id, e]));
  const canContact = viewer.can("people.contact");

  return {
    all: employees,
    departments: db.departments,
    teams,
    canContact,
    get: (id: string | null | undefined) => (id ? byId.get(id) : undefined),
    name: (id: string | null | undefined) => fullName(id ? byId.get(id) : undefined),
    department: (id: string) => db.departments.find((d) => d.id === id),
    team: (id: string) => teams.find((t) => t.id === id),
    teamsOf: (employeeId: string) => teams.filter((t) => t.memberIds.includes(employeeId)),
    directReports: (id: string) => employees.filter((e) => e.managerId === id),
    reportingLine: (id: string) => reportingLine(employees, id),
    chain: (id: string) => {
      const out: Employee[] = [];
      let cur = byId.get(id);
      while (cur?.managerId) {
        const m = byId.get(cur.managerId);
        if (!m || out.includes(m)) break;
        out.push(m);
        cur = m;
      }
      return out;
    },
    roots: () => employees.filter((e) => !e.managerId || !byId.has(e.managerId)),
    locationLabel: (l: Location) => LOCATION_LABEL[l],
    filter: (f: PeopleFilter) => {
      const q = f.query?.trim().toLowerCase() ?? "";
      const team = f.teamId ? teams.find((t) => t.id === f.teamId) : undefined;
      return employees
        .filter((e) => (f.departmentId ? e.departmentId === f.departmentId : true))
        .filter((e) => (f.location && f.location !== "all" ? e.location === f.location : true))
        .filter((e) => (team ? team.memberIds.includes(e.id) : true))
        .filter((e) => {
          if (!q) return true;
          const hay = [fullName(e), e.title, e.email, ...e.skills, ...e.languages, db.departments.find((d) => d.id === e.departmentId)?.name ?? ""]
            .join(" ")
            .toLowerCase();
          return q.split(/\s+/).every((term) => hay.includes(term));
        })
        .sort((a, b) => a.firstName.localeCompare(b.firstName));
    },
  };
}
