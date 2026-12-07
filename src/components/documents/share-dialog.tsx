"use client";

import { useState } from "react";
import { Link2, X } from "lucide-react";
import { toast } from "sonner";
import { PersonChip } from "@/components/common/person";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { DriveItem } from "@/data/types";
import { fullName, useViewer } from "@/lib/services/core";
import { useDrive } from "@/lib/services/documents";
import { usePeople } from "@/lib/services/people";

export function ShareDialog({ item, onClose }: { item: DriveItem | null; onClose: () => void }) {
  const drive = useDrive();
  const people = usePeople();
  const viewer = useViewer();
  const [person, setPerson] = useState("");
  const [access, setAccess] = useState<"view" | "edit">("view");
  // Read the live item so the list updates after sharing.
  const live = item ? drive.get(item.id) : undefined;
  const candidates = people.all.filter((e) => e.id !== viewer.user.id && !live?.shares.some((s) => s.employeeId === e.id));

  return (
    <Dialog open={item !== null} onOpenChange={(o) => { if (!o) { setPerson(""); onClose(); } }}>
      <DialogContent>
        {live && (
          <>
            <DialogHeader>
              <DialogTitle className="truncate pr-6">Share “{live.name}”</DialogTitle>
              <DialogDescription>People you add get a notification. Sharing is recorded in the audit log.</DialogDescription>
            </DialogHeader>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
              <div className="flex-1 space-y-2">
                <Label htmlFor="share-person">Add people</Label>
                <Select value={person} onValueChange={setPerson}>
                  <SelectTrigger id="share-person" className="h-9 w-full"><SelectValue placeholder="Choose a colleague" /></SelectTrigger>
                  <SelectContent className="max-h-72">
                    {candidates.map((e) => <SelectItem key={e.id} value={e.id}>{fullName(e)} · {e.title}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <Select value={access} onValueChange={(v) => setAccess(v as "view" | "edit")}>
                <SelectTrigger className="h-9 w-32" aria-label="Access level"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="view">Can view</SelectItem>
                  <SelectItem value="edit">Can edit</SelectItem>
                </SelectContent>
              </Select>
              <Button
                className="h-9"
                disabled={!person}
                onClick={() => {
                  drive.share(live.id, person, access);
                  toast.success(`Shared with ${people.name(person)}`);
                  setPerson("");
                }}
              >
                Share
              </Button>
            </div>
            <div>
              <p className="mb-2 text-sm font-medium">People with access</p>
              <ul className="max-h-60 space-y-2 overflow-y-auto">
                <li className="flex items-center justify-between gap-3">
                  <PersonChip person={people.get(live.ownerId)} />
                  <span className="text-xs text-muted-foreground">Owner</span>
                </li>
                {live.shares.map((s) => (
                  <li key={s.employeeId} className="flex items-center justify-between gap-3">
                    <PersonChip person={people.get(s.employeeId)} />
                    <span className="flex items-center gap-1 text-xs text-muted-foreground">
                      {s.access === "edit" ? "Can edit" : "Can view"}
                      <Button variant="ghost" size="icon-xs" aria-label={`Remove ${people.name(s.employeeId)}`} onClick={() => { drive.unshare(live.id, s.employeeId); toast.success("Access removed"); }}>
                        <X />
                      </Button>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
            <DialogFooter className="sm:justify-between">
              <Button variant="outline" onClick={() => { void navigator.clipboard?.writeText(`${window.location.origin}/documents?folder=${live.parentId ?? ""}&file=${live.id}`); toast.success("Link copied", { description: "Anyone at Penrose with access can open it." }); }}>
                <Link2 /> Copy link
              </Button>
              <Button onClick={onClose}>Done</Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
