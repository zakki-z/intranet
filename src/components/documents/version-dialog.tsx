"use client";

import { useState } from "react";
import { History } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { DriveItem } from "@/data/types";
import { useDrive } from "@/lib/services/documents";

export function VersionDialog({ item, onClose }: { item: DriveItem | null; onClose: () => void }) {
  const drive = useDrive();
  const [note, setNote] = useState("");
  const [fileName, setFileName] = useState("");
  const next = (item?.versions.at(-1)?.version ?? 0) + 1;
  return (
    <Dialog open={item !== null} onOpenChange={(o) => { if (!o) { setNote(""); setFileName(""); onClose(); } }}>
      <DialogContent>
        {item && (
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              drive.newVersion(item.id, note.trim());
              toast.success(`Version ${next} uploaded`, { description: item.name });
              setNote("");
              setFileName("");
              onClose();
            }}
          >
            <DialogHeader>
              <DialogTitle className="truncate pr-6">New version of “{item.name}”</DialogTitle>
              <DialogDescription>This becomes version {next}. Earlier versions stay in the history.</DialogDescription>
            </DialogHeader>
            <div className="space-y-2">
              <Label htmlFor="version-file">File</Label>
              <Input id="version-file" type="file" onChange={(e) => setFileName(e.target.files?.[0]?.name ?? "")} />
              <p className="text-xs text-muted-foreground">{fileName ? `Selected ${fileName}.` : "Optional in the demo."} Nothing leaves your computer.</p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="version-note">What changed?</Label>
              <Input id="version-note" value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. Updated figures after client review" />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
              <Button type="submit"><History /> Upload version {next}</Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
