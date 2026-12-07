"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Inbox, MessageSquare, Plus } from "lucide-react";
import { EmptyState, PageHeader, StatCard } from "@/components/common/page";
import { PersonAvatar } from "@/components/common/person";
import { PRIORITY, StatusPill, TICKET_STATUS } from "@/components/common/status";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { Ticket, TicketKind, TicketStatus } from "@/data/types";
import { relative } from "@/lib/dates";
import { usePeople } from "@/lib/services/people";
import { useSupport } from "@/lib/services/support";
import { cn } from "@/lib/utils";
import { KIND_META, NewTicketDialog } from "./new-ticket-dialog";

type View = "mine" | "assigned" | "triage" | "equipment";

export function SupportView() {
  const support = useSupport();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const newParam = params.get("new") as TicketKind | null;
  const about = params.get("about");
  const view = (params.get("view") as View | null) ?? (support.canTriage ? "triage" : "mine");
  const [status, setStatus] = useState<"open" | "all" | TicketStatus>("open");
  const [query, setQuery] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogKind, setDialogKind] = useState<TicketKind>("incident");
  const dialogFromUrl = newParam !== null && ["incident", "request", "equipment"].includes(newParam);

  const openDialog = (k: TicketKind) => {
    setDialogKind(k);
    setDialogOpen(true);
  };
  const closeDialog = (o: boolean) => {
    setDialogOpen(o);
    if (!o && dialogFromUrl) router.replace(pathname, { scroll: false });
  };

  const base: Ticket[] =
    view === "triage" && support.canTriage ? support.all
      : view === "assigned" ? support.assignedToMe
        : view === "equipment" ? support.mine.filter((t) => t.kind === "equipment")
          : support.mine;
  const q = query.trim().toLowerCase();
  const list = base
    .filter((t) => (status === "all" ? true : status === "open" ? t.status !== "resolved" && t.status !== "closed" : t.status === status))
    .filter((t) => !q || `${t.number} ${t.title} ${t.category}`.toLowerCase().includes(q));

  const tabs: { id: View; label: string; count: number; hidden?: boolean }[] = [
    { id: "triage", label: "Triage queue", count: support.all.filter((t) => t.status !== "resolved" && t.status !== "closed").length, hidden: !support.canTriage },
    { id: "mine", label: "My tickets", count: support.mine.length },
    { id: "assigned", label: "Assigned to me", count: support.assignedToMe.length, hidden: !support.assignedToMe.length && !support.canTriage },
    { id: "equipment", label: "My equipment", count: support.mine.filter((t) => t.kind === "equipment").length },
  ];

  return (
    <div>
      <PageHeader
        title="IT & Support"
        description="Report issues, request equipment and access, and follow up with IT."
        actions={<Button onClick={() => openDialog("incident")}><Plus /> New ticket</Button>}
      />

      <div className="mb-6 grid gap-3 sm:grid-cols-3">
        {(Object.keys(KIND_META) as TicketKind[]).map((k) => {
          const M = KIND_META[k];
          return (
            <button key={k} type="button" onClick={() => openDialog(k)} className="flex items-center gap-4 rounded-xl border bg-card p-4 text-left outline-none transition-colors hover:border-foreground/30 focus-visible:ring-2 focus-visible:ring-ring">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-muted"><M.icon className="size-5" /></span>
              <span>
                <span className="block font-medium">{M.label}</span>
                <span className="block text-sm text-muted-foreground">{M.description}</span>
              </span>
            </button>
          );
        })}
      </div>

      {support.canTriage && (
        <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatCard label="Unassigned" value={support.unassigned.length} />
          <StatCard label="Urgent or high" value={support.all.filter((t) => (t.priority === "urgent" || t.priority === "high") && t.status !== "resolved" && t.status !== "closed").length} />
          <StatCard label="In progress" value={support.all.filter((t) => t.status === "in-progress").length} />
          <StatCard label="Resolved this month" value={support.all.filter((t) => t.status === "resolved" || t.status === "closed").length} />
        </div>
      )}

      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="-mx-1 flex gap-1 overflow-x-auto px-1" role="tablist" aria-label="Ticket views">
          {tabs.filter((t) => !t.hidden).map((t) => (
            <button
              key={t.id}
              role="tab"
              aria-selected={view === t.id}
              onClick={() => router.replace(`${pathname}?view=${t.id}`, { scroll: false })}
              className={cn(
                "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring",
                view === t.id ? "border-foreground bg-foreground text-background" : "bg-card text-muted-foreground hover:text-foreground",
              )}
            >
              {t.label} <span className="tabular-nums opacity-70">{t.count}</span>
            </button>
          ))}
        </div>
        <div className="flex gap-2 lg:ml-auto">
          <Select value={status} onValueChange={(v) => setStatus(v as typeof status)}>
            <SelectTrigger className="h-9 w-36" aria-label="Status"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="open">Open</SelectItem>
              <SelectItem value="all">All statuses</SelectItem>
              {(Object.keys(TICKET_STATUS) as TicketStatus[]).map((s) => <SelectItem key={s} value={s}>{TICKET_STATUS[s].label}</SelectItem>)}
            </SelectContent>
          </Select>
          <label htmlFor="ticket-search" className="sr-only">Search tickets</label>
          <Input id="ticket-search" placeholder="Search tickets…" value={query} onChange={(e) => setQuery(e.target.value)} className="h-9 lg:w-56" />
        </div>
      </div>

      {list.length === 0 ? (
        <EmptyState icon={Inbox} title="No tickets here" description={status === "open" ? "Nothing open. Switch the status filter to see older tickets." : "Nothing matches these filters."} action={<Button variant="outline" onClick={() => openDialog("incident")}><Plus /> New ticket</Button>} />
      ) : (
        <ul className="divide-y rounded-xl border bg-card">
          {list.map((t) => <TicketRow key={t.id} ticket={t} showRequester={view === "triage" || view === "assigned"} />)}
        </ul>
      )}

      <NewTicketDialog
        key={`${dialogFromUrl ? newParam : dialogKind}-${dialogOpen || dialogFromUrl}`}
        open={dialogOpen || dialogFromUrl}
        onOpenChange={closeDialog}
        initialKind={dialogFromUrl ? newParam! : dialogKind}
        initialTitle={about ? `Update needed: ${about}` : ""}
      />
    </div>
  );
}

function TicketRow({ ticket: t, showRequester }: { ticket: Ticket; showRequester: boolean }) {
  const people = usePeople();
  const Icon = KIND_META[t.kind].icon;
  const assignee = people.get(t.assigneeId);
  return (
    <li>
      <Link href={`/support/${t.id}`} className="flex items-center gap-4 px-4 py-3.5 outline-none hover:bg-muted/50 focus-visible:bg-muted/50 sm:px-5">
        <Icon className="size-4 shrink-0 text-muted-foreground" aria-label={t.kind} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium"><span className="font-mono text-xs text-muted-foreground">#{t.number}</span> {t.title}</p>
          <p className="truncate text-xs text-muted-foreground">
            {t.category}
            {showRequester && <> · from {people.name(t.requesterId)}</>} · updated {relative(t.updatedAt)}
            {t.comments.length > 0 && <span className="ml-2 inline-flex items-center gap-1"><MessageSquare className="size-3" />{t.comments.filter((c) => !c.internal).length}</span>}
          </p>
        </div>
        <span className="hidden sm:block"><StatusPill tone={PRIORITY[t.priority].tone} dot={false}>{PRIORITY[t.priority].label}</StatusPill></span>
        <StatusPill tone={TICKET_STATUS[t.status].tone}>{TICKET_STATUS[t.status].label}</StatusPill>
        <span className="hidden w-8 md:block" title={assignee ? `Assigned to ${people.name(assignee.id)}` : "Unassigned"}>
          {assignee ? <PersonAvatar person={assignee} size="xs" /> : <span className="inline-block size-6 rounded-full border border-dashed" aria-label="Unassigned" />}
        </span>
      </Link>
    </li>
  );
}
