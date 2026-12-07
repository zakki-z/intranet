"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { Lock, Send } from "lucide-react";
import { toast } from "sonner";
import { NotFoundState } from "@/components/common/not-found";
import { PersonAvatar, PersonChip } from "@/components/common/person";
import { PRIORITY, StatusPill, TICKET_STATUS } from "@/components/common/status";
import { AccessDenied } from "@/components/shell/access-denied";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { Priority, TicketStatus } from "@/data/types";
import { formatDate, relative } from "@/lib/dates";
import { fullName, useViewer } from "@/lib/services/core";
import { usePeople } from "@/lib/services/people";
import { useSupport } from "@/lib/services/support";
import { cn } from "@/lib/utils";
import { KIND_META } from "./new-ticket-dialog";

export function TicketView() {
  const { id } = useParams<{ id: string }>();
  const support = useSupport();
  const people = usePeople();
  const viewer = useViewer();
  const [body, setBody] = useState("");
  const [internal, setInternal] = useState(false);
  const ticket = support.get(id);

  if (ticket === undefined) return <NotFoundState title="Ticket not found" backHref="/support" backLabel="Back to IT & Support" />;
  if (ticket === "denied") return <AccessDenied permission="support.triage" />;

  const isRequester = ticket.requesterId === viewer.user.id;
  const isAgent = support.canTriage || ticket.assigneeId === viewer.user.id;
  const closed = ticket.status === "resolved" || ticket.status === "closed";
  const comments = ticket.comments.filter((c) => !c.internal || isAgent);
  const Icon = KIND_META[ticket.kind].icon;

  return (
    <div>
      <Breadcrumb className="mb-4">
        <BreadcrumbList>
          <BreadcrumbItem><BreadcrumbLink asChild><Link href="/support">IT & Support</Link></BreadcrumbLink></BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem><BreadcrumbPage>#{ticket.number}</BreadcrumbPage></BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <div className="grid gap-6 lg:grid-cols-[1fr_18rem]">
        <div className="min-w-0 space-y-6">
          <div className="rounded-xl border bg-card p-5 sm:p-6">
            <p className="flex items-center gap-2 text-sm text-muted-foreground"><Icon className="size-4" /> {KIND_META[ticket.kind].label} · {ticket.category}</p>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight">{ticket.title}</h1>
            <div className="mt-3 flex flex-wrap gap-2">
              <StatusPill tone={TICKET_STATUS[ticket.status].tone}>{TICKET_STATUS[ticket.status].label}</StatusPill>
              <StatusPill tone={PRIORITY[ticket.priority].tone} dot={false}>{PRIORITY[ticket.priority].label} priority</StatusPill>
            </div>
            <div className="mt-5 flex gap-3 border-t pt-5">
              <PersonAvatar person={people.get(ticket.requesterId)} size="sm" />
              <div className="min-w-0">
                <p className="text-sm"><span className="font-medium">{people.name(ticket.requesterId)}</span> <span className="text-muted-foreground">opened {relative(ticket.createdAt)}</span></p>
                <p className="mt-1 text-sm leading-6 whitespace-pre-wrap">{ticket.description}</p>
              </div>
            </div>
          </div>

          <section aria-label="Conversation">
            <h2 className="mb-3 text-sm font-semibold">Conversation ({comments.length})</h2>
            {comments.length === 0 ? (
              <p className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">No replies yet. IT usually responds within one working day.</p>
            ) : (
              <ol className="space-y-3">
                {comments.map((c) => {
                  const author = people.get(c.authorId);
                  const mine = c.authorId === viewer.user.id;
                  return (
                    <li key={c.id} className={cn("flex gap-3", mine && "flex-row-reverse")}>
                      <PersonAvatar person={author} size="sm" />
                      <div className={cn("max-w-[85%] rounded-xl border px-4 py-3", c.internal ? "border-dashed border-warning/50 bg-warning/5" : mine ? "bg-foreground text-background" : "bg-card")}>
                        <p className={cn("text-xs", mine && !c.internal ? "text-background/70" : "text-muted-foreground")}>
                          <span className="font-medium">{fullName(author)}</span> · {relative(c.at)}
                          {c.internal && <span className="ml-2 inline-flex items-center gap-1 text-warning"><Lock className="size-3" /> Internal note</span>}
                        </p>
                        <p className="mt-1 text-sm leading-6 whitespace-pre-wrap">{c.body}</p>
                      </div>
                    </li>
                  );
                })}
              </ol>
            )}
          </section>

          <form
            className="rounded-xl border bg-card p-4"
            onSubmit={(e) => {
              e.preventDefault();
              if (!body.trim()) return;
              support.comment(ticket.id, body.trim(), internal);
              toast.success(internal ? "Internal note added" : "Reply sent");
              setBody("");
              setInternal(false);
            }}
          >
            <Label htmlFor="reply" className="sr-only">Reply</Label>
            <Textarea id="reply" value={body} onChange={(e) => setBody(e.target.value)} placeholder={closed ? "Reply to reopen the conversation…" : "Write a reply…"} rows={3} />
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              {isAgent ? (
                <div className="flex items-center gap-2">
                  <Checkbox id="internal" checked={internal} onCheckedChange={(v) => setInternal(v === true)} />
                  <Label htmlFor="internal" className="font-normal">Internal note (hidden from requester)</Label>
                </div>
              ) : <span />}
              <Button type="submit" disabled={!body.trim()}><Send /> {internal ? "Add note" : "Send reply"}</Button>
            </div>
          </form>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-20 lg:self-start">
          <div className="space-y-4 rounded-xl border bg-card p-5">
            <div>
              <p className="mb-1.5 text-xs text-muted-foreground">Status</p>
              {isAgent ? (
                <Select value={ticket.status} onValueChange={(v) => { support.setStatus(ticket.id, v as TicketStatus); toast.success(`Status: ${TICKET_STATUS[v].label}`); }}>
                  <SelectTrigger className="h-9 w-full" aria-label="Status"><SelectValue /></SelectTrigger>
                  <SelectContent>{(Object.keys(TICKET_STATUS) as TicketStatus[]).map((s) => <SelectItem key={s} value={s}>{TICKET_STATUS[s].label}</SelectItem>)}</SelectContent>
                </Select>
              ) : (
                <StatusPill tone={TICKET_STATUS[ticket.status].tone}>{TICKET_STATUS[ticket.status].label}</StatusPill>
              )}
            </div>
            <div>
              <p className="mb-1.5 text-xs text-muted-foreground">Priority</p>
              {support.canTriage ? (
                <Select value={ticket.priority} onValueChange={(v) => { support.setPriority(ticket.id, v as Priority); toast.success(`Priority: ${PRIORITY[v].label}`); }}>
                  <SelectTrigger className="h-9 w-full" aria-label="Priority"><SelectValue /></SelectTrigger>
                  <SelectContent>{(["low", "medium", "high", "urgent"] as Priority[]).map((p) => <SelectItem key={p} value={p}>{PRIORITY[p].label}</SelectItem>)}</SelectContent>
                </Select>
              ) : (
                <StatusPill tone={PRIORITY[ticket.priority].tone} dot={false}>{PRIORITY[ticket.priority].label}</StatusPill>
              )}
            </div>
            <div>
              <p className="mb-1.5 text-xs text-muted-foreground">Assignee</p>
              {support.canTriage ? (
                <Select value={ticket.assigneeId ?? "none"} onValueChange={(v) => { support.assign(ticket.id, v === "none" ? null : v); toast.success(v === "none" ? "Unassigned" : `Assigned to ${people.name(v)}`); }}>
                  <SelectTrigger className="h-9 w-full" aria-label="Assignee"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Unassigned</SelectItem>
                    {support.agents.map((a) => <SelectItem key={a.id} value={a.id}>{fullName(a)}</SelectItem>)}
                  </SelectContent>
                </Select>
              ) : ticket.assigneeId ? (
                <PersonChip person={people.get(ticket.assigneeId)} />
              ) : (
                <p className="text-sm text-muted-foreground">Waiting for triage</p>
              )}
            </div>
            {isRequester && !isAgent && (
              <div className="border-t pt-4">
                {closed ? (
                  <Button variant="outline" className="w-full" onClick={() => { support.setStatus(ticket.id, "open"); toast.success("Ticket reopened"); }}>Reopen ticket</Button>
                ) : (
                  <Button variant="outline" className="w-full" onClick={() => { support.setStatus(ticket.id, "resolved"); toast.success("Marked as resolved"); }}>Mark as resolved</Button>
                )}
              </div>
            )}
          </div>
          <dl className="space-y-3 rounded-xl border bg-card p-5 text-sm">
            <div><dt className="text-xs text-muted-foreground">Requester</dt><dd className="mt-1"><PersonChip person={people.get(ticket.requesterId)} /></dd></div>
            <div><dt className="text-xs text-muted-foreground">Created</dt><dd>{formatDate(ticket.createdAt, "d MMM yyyy, HH:mm")}</dd></div>
            <div><dt className="text-xs text-muted-foreground">Last update</dt><dd>{relative(ticket.updatedAt)}</dd></div>
          </dl>
        </aside>
      </div>
    </div>
  );
}
