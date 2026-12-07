"use client";

import { useState } from "react";
import { addMonths, eachDayOfInterval, endOfMonth, format, getDay, isSameMonth, parseISO, startOfMonth } from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Section } from "@/components/common/page";
import { PersonAvatar } from "@/components/common/person";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { AttendanceStatus } from "@/data/types";
import { formatTime, now, todayKey, workdayFromNow } from "@/lib/dates";
import { fullName, useViewer } from "@/lib/services/core";
import { useHr } from "@/lib/services/hr";
import { cn } from "@/lib/utils";
import { ClockCard, HrHeader } from "./hr-common";

const STATUS_STYLE: Record<AttendanceStatus, { label: string; cell: string; dot: string }> = {
  office: { label: "Studio", cell: "bg-foreground text-background", dot: "bg-foreground" },
  remote: { label: "Remote", cell: "bg-info/15 text-info", dot: "bg-info" },
  leave: { label: "Leave", cell: "bg-warning/15 text-warning", dot: "bg-warning" },
  absent: { label: "Absent", cell: "bg-danger/15 text-danger", dot: "bg-danger" },
};

export function AttendanceView() {
  const hr = useHr();
  const viewer = useViewer();
  const [personId, setPersonId] = useState(viewer.user.id);
  const [offset, setOffset] = useState(0);
  const month = addMonths(startOfMonth(now()), offset);
  const records = hr.attendanceFor(personId);
  const byDay = new Map(records.map((r) => [r.date, r]));
  const days = eachDayOfInterval({ start: startOfMonth(month), end: endOfMonth(month) });
  const lead = (getDay(days[0]) + 6) % 7; // Monday first
  const inMonth = records.filter((r) => isSameMonth(parseISO(r.date), month));
  const person = hr.inScope.find((e) => e.id === personId) ?? viewer.user;
  const today = todayKey();
  const todayRecs = hr.attendanceOn(today);
  const offToday = hr.whoIsOff(today);

  const trend = Array.from({ length: 10 }, (_, i) => workdayFromNow(-(10 - i))).map((day) => {
    const recs = hr.attendanceOn(day);
    return {
      day: format(parseISO(day), "EEE d"),
      Studio: recs.filter((r) => r.status === "office").length,
      Remote: recs.filter((r) => r.status === "remote").length,
      Leave: recs.filter((r) => r.status === "leave").length,
    };
  });

  return (
    <div>
      <HrHeader description="Clock in and out, and see where people are working." />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Section
            title={format(month, "MMMM yyyy")}
            description={personId === viewer.user.id ? "Your attendance" : `Attendance for ${fullName(person)}`}
            action={
              <div className="flex items-center gap-1">
                <Button variant="ghost" size="icon-sm" aria-label="Previous month" onClick={() => setOffset((o) => o - 1)}><ChevronLeft /></Button>
                <Button variant="ghost" size="sm" onClick={() => setOffset(0)} disabled={offset === 0}>This month</Button>
                <Button variant="ghost" size="icon-sm" aria-label="Next month" onClick={() => setOffset((o) => o + 1)} disabled={offset >= 0}><ChevronRight /></Button>
              </div>
            }
          >
            {hr.scope !== "self" && (
              <div className="mb-4">
                <Select value={personId} onValueChange={setPersonId}>
                  <SelectTrigger className="h-9 w-full sm:w-72" aria-label="Person"><SelectValue /></SelectTrigger>
                  <SelectContent className="max-h-72">
                    {hr.inScope.map((e) => <SelectItem key={e.id} value={e.id}>{fullName(e)}{e.id === viewer.user.id ? " (you)" : ""}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            )}
            <div className="grid grid-cols-7 gap-1 text-center text-xs">
              {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => <div key={d} className="pb-1 font-medium text-muted-foreground">{d}</div>)}
              {Array.from({ length: lead }, (_, i) => <div key={`pad-${i}`} aria-hidden />)}
              {days.map((d) => {
                const key = format(d, "yyyy-MM-dd");
                const rec = byDay.get(key);
                const weekend = getDay(d) === 0 || getDay(d) === 6;
                const style = rec ? STATUS_STYLE[rec.status] : null;
                const label = `${format(d, "EEEE d MMMM")}: ${style ? style.label : weekend ? "weekend" : key > today ? "upcoming" : "no record"}${rec?.clockIn ? `, ${formatTime(rec.clockIn)}${rec.clockOut ? ` to ${formatTime(rec.clockOut)}` : ""}` : ""}`;
                return (
                  <div
                    key={key}
                    title={label}
                    aria-label={label}
                    className={cn(
                      "flex aspect-square flex-col items-center justify-center rounded-md border text-sm sm:aspect-[4/3]",
                      style ? `${style.cell} border-transparent` : weekend ? "border-transparent text-muted-foreground/50" : "text-muted-foreground",
                      key === today && "ring-2 ring-foreground ring-offset-2 ring-offset-card",
                    )}
                  >
                    <span className="font-medium">{format(d, "d")}</span>
                    {rec?.clockIn && <span className="hidden text-[0.65rem] opacity-80 sm:block">{formatTime(rec.clockIn)}</span>}
                  </div>
                );
              })}
            </div>
            <div className="mt-4 flex flex-wrap gap-4 text-xs text-muted-foreground">
              {(Object.keys(STATUS_STYLE) as AttendanceStatus[]).map((s) => (
                <span key={s} className="flex items-center gap-1.5"><span className={`size-2.5 rounded-sm ${STATUS_STYLE[s].dot}`} />{STATUS_STYLE[s].label} ({inMonth.filter((r) => r.status === s).length})</span>
              ))}
            </div>
          </Section>

          {hr.scope !== "self" && (
            <Section title="Last 10 working days" description={hr.scope === "all" ? "Everyone at Penrose" : "You and your reporting line"}>
              <div className="h-64" role="img" aria-label="Stacked bar chart of studio, remote and leave days over the last ten working days">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={trend} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                    <CartesianGrid vertical={false} stroke="var(--border)" />
                    <XAxis dataKey="day" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} />
                    <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} />
                    <Tooltip cursor={{ fill: "var(--muted)" }} contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12, color: "var(--popover-foreground)" }} />
                    <Bar dataKey="Studio" stackId="a" fill="var(--chart-1)" />
                    <Bar dataKey="Remote" stackId="a" fill="var(--chart-3)" />
                    <Bar dataKey="Leave" stackId="a" fill="var(--chart-2)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-2 flex gap-4 text-xs text-muted-foreground">
                <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-sm bg-chart-1" /> Studio</span>
                <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-sm bg-chart-3" /> Remote</span>
                <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-sm bg-chart-2" /> Leave</span>
              </div>
            </Section>
          )}
        </div>
        <div className="space-y-6">
          <ClockCard />
          {hr.scope !== "self" && (
            <Section title="Today">
              <ul className="space-y-2.5">
                {hr.inScope.filter((e) => e.id !== viewer.user.id).map((e) => {
                  const rec = todayRecs.find((a) => a.employeeId === e.id);
                  const off = offToday.some((l) => l.employeeId === e.id);
                  const label = off ? "On leave" : rec?.clockIn ? `${rec.status === "office" ? "Studio" : "Remote"} · ${formatTime(rec.clockIn)}` : "Not clocked in";
                  return (
                    <li key={e.id} className="flex items-center gap-2.5 text-sm">
                      <PersonAvatar person={e} size="xs" />
                      <button type="button" className="min-w-0 flex-1 truncate text-left hover:underline" onClick={() => setPersonId(e.id)}>{fullName(e)}</button>
                      <span className={cn("shrink-0 text-xs", off ? "text-warning" : rec?.clockIn ? "" : "text-muted-foreground")}>{label}</span>
                    </li>
                  );
                })}
              </ul>
            </Section>
          )}
        </div>
      </div>
    </div>
  );
}
