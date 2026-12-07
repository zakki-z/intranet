"use client";

import Link from "next/link";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Users } from "lucide-react";
import { EmptyState, PageHeader, Section, StatCard } from "@/components/common/page";
import { PersonAvatar } from "@/components/common/person";
import { StatusPill } from "@/components/common/status";
import { Progress } from "@/components/ui/progress";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useAcademy } from "@/lib/services/academy";
import { fullName, useViewer } from "@/lib/services/core";
import { AcademyNav } from "./academy-view";

export function TeamView() {
  const academy = useAcademy();
  const viewer = useViewer();
  const rows = academy.teamRows();
  const scopeLabel = viewer.can("hr.all") ? "everyone at Penrose" : "your reporting line";

  if (rows.length === 0) {
    return (
      <div>
        <PageHeader title="Academy" description="Training progress for your team." />
        <AcademyNav />
        <EmptyState icon={Users} title="No one reports to you" description="Team progress shows people in your reporting line." />
      </div>
    );
  }

  const chart = rows
    .map((r) => ({
      name: r.employee.firstName,
      Completed: r.rows.filter((x) => x.progress === 100).length,
      "In progress": r.rows.filter((x) => x.progress < 100).length,
    }))
    .sort((a, b) => b.Completed + b["In progress"] - (a.Completed + a["In progress"]));
  const required = rows.reduce((n, r) => n + r.required, 0);
  const requiredDone = rows.reduce((n, r) => n + r.requiredDone, 0);
  const behind = rows.filter((r) => r.requiredDone < r.required);
  const enrolments = rows.reduce((n, r) => n + r.rows.length, 0);

  return (
    <div>
      <PageHeader title="Academy" description={`Training progress for ${scopeLabel}.`} />
      <AcademyNav />
      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="People" value={rows.length} />
        <StatCard label="Enrolments" value={enrolments} />
        <StatCard label="Required training" value={`${required ? Math.round((requiredDone / required) * 100) : 100}%`} hint={`${requiredDone} of ${required} completed`} />
        <StatCard label="Behind on required" value={behind.length} hint={behind.slice(0, 3).map((b) => b.employee.firstName).join(", ") || "Nobody"} />
      </div>

      <Section title="Programmes per person" description="Completed and in-progress enrolments." className="mb-6">
        <div className="h-72" role="img" aria-label="Bar chart of completed and in-progress programmes per person">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chart} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke="var(--border)" />
              <XAxis dataKey="name" tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: "var(--muted-foreground)" }} interval={0} angle={rows.length > 8 ? -35 : 0} textAnchor={rows.length > 8 ? "end" : "middle"} height={rows.length > 8 ? 50 : 30} />
              <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: "var(--muted-foreground)" }} />
              <Tooltip cursor={{ fill: "var(--muted)" }} contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12, color: "var(--popover-foreground)" }} />
              <Bar dataKey="Completed" stackId="a" fill="var(--chart-1)" radius={[0, 0, 0, 0]} />
              <Bar dataKey="In progress" stackId="a" fill="var(--chart-2)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="mt-2 flex gap-4 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-sm bg-chart-1" /> Completed</span>
          <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-sm bg-chart-2" /> In progress</span>
        </div>
      </Section>

      <div className="overflow-hidden rounded-xl border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Person</TableHead>
              <TableHead className="hidden md:table-cell">Programmes</TableHead>
              <TableHead>Required</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((r) => (
              <TableRow key={r.employee.id}>
                <TableCell>
                  <Link href={`/people/${r.employee.id}`} className="flex items-center gap-3 hover:underline">
                    <PersonAvatar person={r.employee} size="sm" />
                    <span className="min-w-0">
                      <span className="block font-medium">{fullName(r.employee)}</span>
                      <span className="block text-xs text-muted-foreground">{r.employee.title}</span>
                    </span>
                  </Link>
                </TableCell>
                <TableCell className="hidden md:table-cell">
                  {r.rows.length === 0 ? (
                    <span className="text-sm text-muted-foreground">Not enrolled</span>
                  ) : (
                    <ul className="space-y-2">
                      {r.rows.map((x) => (
                        <li key={x.programme.id} className="flex items-center gap-3">
                          <span className="w-48 truncate text-sm">{x.programme.title}</span>
                          <Progress value={x.progress} className="w-24" aria-label={`${x.programme.title} progress`} />
                          <span className="w-10 text-right text-xs tabular-nums text-muted-foreground">{x.progress}%</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </TableCell>
                <TableCell>
                  <StatusPill tone={r.requiredDone === r.required ? "success" : "warning"}>{r.requiredDone}/{r.required}</StatusPill>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
