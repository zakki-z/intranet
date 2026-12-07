"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { AlertTriangle, HardDrive, KeyRound } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { TICKET_CATEGORIES } from "@/data/support";
import type { Priority, TicketKind } from "@/data/types";
import { useSupport } from "@/lib/services/support";
import { cn } from "@/lib/utils";

export const KIND_META: Record<TicketKind, { label: string; description: string; icon: typeof AlertTriangle }> = {
  incident: { label: "Report an issue", description: "Something is broken or not working", icon: AlertTriangle },
  request: { label: "Request access or software", description: "Accounts, licences, tooling", icon: KeyRound },
  equipment: { label: "Request equipment", description: "Laptops, monitors, headsets", icon: HardDrive },
};

export function NewTicketDialog({
  open,
  onOpenChange,
  initialKind = "incident",
  initialTitle = "",
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  initialKind?: TicketKind;
  initialTitle?: string;
}) {
  const support = useSupport();
  const router = useRouter();
  const [kind, setKind] = useState<TicketKind>(initialKind);
  const [category, setCategory] = useState<string>(TICKET_CATEGORIES[initialKind][0]);
  const [title, setTitle] = useState(initialTitle);
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<Priority>(initialKind === "incident" ? "medium" : "low");

  const pickKind = (k: TicketKind) => {
    setKind(k);
    setCategory(TICKET_CATEGORIES[k][0]);
    setPriority(k === "incident" ? "medium" : "low");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (!title.trim() || !description.trim()) return;
            const t = support.create({ kind, title: title.trim(), description: description.trim(), category, priority });
            toast.success(`Ticket #${t.number} created`, { description: "IT has been notified." });
            setTitle("");
            setDescription("");
            onOpenChange(false);
            router.push(`/support/${t.id}`);
          }}
        >
          <DialogHeader>
            <DialogTitle>New ticket</DialogTitle>
            <DialogDescription>IT replies within one working day. Urgent incidents page the on-call engineer.</DialogDescription>
          </DialogHeader>
          <fieldset>
            <legend className="mb-2 text-sm font-medium">What do you need?</legend>
            <div className="grid gap-2 sm:grid-cols-3" role="radiogroup">
              {(Object.keys(KIND_META) as TicketKind[]).map((k) => {
                const M = KIND_META[k];
                return (
                  <button
                    key={k}
                    type="button"
                    role="radio"
                    aria-checked={kind === k}
                    onClick={() => pickKind(k)}
                    className={cn("rounded-lg border p-3 text-left outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring", kind === k ? "border-foreground bg-muted" : "hover:border-foreground/30")}
                  >
                    <M.icon className="size-4" />
                    <span className="mt-2 block text-sm font-medium">{M.label}</span>
                    <span className="block text-xs text-muted-foreground">{M.description}</span>
                  </button>
                );
              })}
            </div>
          </fieldset>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="t-category">Category</Label>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger id="t-category" className="h-9 w-full"><SelectValue /></SelectTrigger>
                <SelectContent>{TICKET_CATEGORIES[kind].map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="t-priority">Priority</Label>
              <Select value={priority} onValueChange={(v) => setPriority(v as Priority)}>
                <SelectTrigger id="t-priority" className="h-9 w-full"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low: whenever convenient</SelectItem>
                  <SelectItem value="medium">Medium: affects my work</SelectItem>
                  <SelectItem value="high">High: blocks my work</SelectItem>
                  <SelectItem value="urgent">Urgent: client impact or security</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="t-title">Summary</Label>
            <Input id="t-title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder={kind === "equipment" ? "e.g. Second monitor for home office" : kind === "request" ? "e.g. Access to the Atlas repository" : "e.g. VPN keeps disconnecting"} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="t-desc">Details</Label>
            <Textarea id="t-desc" value={description} onChange={(e) => setDescription(e.target.value)} rows={4} placeholder="What happened, when, and what you have tried" required />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={!title.trim() || !description.trim()}>Submit ticket</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
