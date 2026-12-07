"use client";

import Link from "next/link";
import { addDays, format, parseISO } from "date-fns";
import { PartyPopper } from "lucide-react";
import { toast } from "sonner";
import { EmptyState } from "@/components/common/page";
import { PersonAvatar } from "@/components/common/person";
import { StatusPill } from "@/components/common/status";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import type { OnboardingItem } from "@/data/types";
import { fullName, useViewer } from "@/lib/services/core";
import { useHr } from "@/lib/services/hr";
import { usePeople } from "@/lib/services/people";
import { cn } from "@/lib/utils";
import { HrHeader } from "./hr-common";

const OWNER_LABEL: Record<OnboardingItem["owner"], string> = { hr: "HR", it: "IT", manager: "Manager", employee: "New starter" };

export function OnboardingView() {
  const hr = useHr();
  const people = usePeople();
  const viewer = useViewer();
  const lists = hr.onboarding;

  return (
    <div>
      <HrHeader description="Checklists for new starters. Each step has an owner: HR, IT, the manager or the new starter." />
      {lists.length === 0 ? (
        <EmptyState icon={PartyPopper} title="No onboarding in progress" description={hr.scope === "self" ? "You finished onboarding a while ago. Welcome aboard." : "Nobody in your scope is onboarding right now."} />
      ) : (
        <div className="space-y-6">
          {lists.map((list) => {
            const emp = people.get(list.employeeId);
            if (!emp) return null;
            const done = list.items.filter((i) => i.done).length;
            const pct = Math.round((done / list.items.length) * 100);
            return (
              <section key={list.employeeId} className="rounded-xl border bg-card">
                <div className="flex flex-col gap-4 border-b p-5 sm:flex-row sm:items-center">
                  <PersonAvatar person={emp} size="md" />
                  <div className="min-w-0 flex-1">
                    <h2 className="font-semibold">
                      <Link href={`/people/${emp.id}`} className="hover:underline">{fullName(emp)}</Link>
                      {emp.id === viewer.user.id && <span className="font-normal text-muted-foreground"> (you)</span>}
                    </h2>
                    <p className="text-sm text-muted-foreground">{emp.title} · started {format(parseISO(emp.startDate), "d MMM")} · buddy <Link href={`/people/${list.buddyId}`} className="hover:underline">{people.name(list.buddyId)}</Link></p>
                  </div>
                  <div className="w-full sm:w-56">
                    <div className="mb-1.5 flex justify-between text-sm"><span>{done}/{list.items.length} steps</span><span className="tabular-nums">{pct}%</span></div>
                    <Progress value={pct} aria-label={`${fullName(emp)} onboarding progress`} />
                  </div>
                  {pct === 100 && <StatusPill tone="success">Complete</StatusPill>}
                </div>
                <ul className="divide-y">
                  {list.items.map((item) => {
                    const due = format(addDays(parseISO(emp.startDate), item.dueInDays), "d MMM");
                    const canTick = hr.canTick(emp.id, item.owner);
                    const id = `ob-${emp.id}-${item.id}`;
                    return (
                      <li key={item.id} className="flex items-center gap-3 px-5 py-3">
                        <Checkbox
                          id={id}
                          checked={item.done}
                          disabled={!canTick}
                          onCheckedChange={() => {
                            hr.toggleOnboarding(emp.id, item.id);
                            if (!item.done) toast.success("Step completed", { description: item.title });
                          }}
                        />
                        <label htmlFor={id} className={cn("min-w-0 flex-1 text-sm", item.done && "text-muted-foreground line-through", canTick && "cursor-pointer")}>{item.title}</label>
                        <span className="hidden text-xs text-muted-foreground sm:inline">Due {due}</span>
                        <StatusPill dot={false} className="w-24 justify-center">{OWNER_LABEL[item.owner]}</StatusPill>
                      </li>
                    );
                  })}
                </ul>
                <p className="px-5 py-3 text-xs text-muted-foreground">You can tick the steps you own. HR can tick any step.</p>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
