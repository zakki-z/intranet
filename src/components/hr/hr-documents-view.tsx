"use client";

import Link from "next/link";
import { useState } from "react";
import { Download, FileText, FileUp, Inbox } from "lucide-react";
import { toast } from "sonner";
import { EmptyState } from "@/components/common/page";
import { PersonAvatar } from "@/components/common/person";
import { StatusPill } from "@/components/common/status";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { EmployeeDocument } from "@/data/types";
import { formatDate } from "@/lib/dates";
import { fullName, useViewer } from "@/lib/services/core";
import { formatSize } from "@/lib/services/documents";
import { useHr } from "@/lib/services/hr";
import { usePeople } from "@/lib/services/people";
import { HrHeader } from "./hr-common";

const KIND_LABEL: Record<EmployeeDocument["kind"], string> = { contract: "Contract", payslip: "Payslip", letter: "Letter", certificate: "Certificate", policy: "Policy" };

export function HrDocumentsView() {
  const hr = useHr();
  const people = usePeople();
  const viewer = useViewer();
  const [person, setPerson] = useState(hr.scope === "self" ? viewer.user.id : "all");
  const [kind, setKind] = useState<"all" | EmployeeDocument["kind"]>("all");
  const [addOpen, setAddOpen] = useState(false);

  const docs = hr.documents.filter((d) => (person === "all" || d.employeeId === person) && (kind === "all" || d.kind === kind));

  return (
    <div>
      <HrHeader description={hr.scope === "self" ? "Your contract, payslips and letters." : "Contracts, payslips and letters for the people you can see."} />
      <div className="mb-4 flex flex-col gap-2 sm:flex-row">
        {hr.scope !== "self" && (
          <Select value={person} onValueChange={setPerson}>
            <SelectTrigger className="h-9 w-full sm:w-64" aria-label="Person"><SelectValue /></SelectTrigger>
            <SelectContent className="max-h-72">
              <SelectItem value="all">Everyone ({hr.inScope.length})</SelectItem>
              {hr.inScope.map((e) => <SelectItem key={e.id} value={e.id}>{fullName(e)}</SelectItem>)}
            </SelectContent>
          </Select>
        )}
        <Select value={kind} onValueChange={(v) => setKind(v as typeof kind)}>
          <SelectTrigger className="h-9 w-full sm:w-44" aria-label="Document type"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All types</SelectItem>
            {(Object.keys(KIND_LABEL) as EmployeeDocument["kind"][]).map((k) => <SelectItem key={k} value={k}>{KIND_LABEL[k]}</SelectItem>)}
          </SelectContent>
        </Select>
        {hr.canAddDocuments && <Button className="h-9 sm:ml-auto" onClick={() => setAddOpen(true)}><FileUp /> Add document</Button>}
      </div>
      {docs.length === 0 ? (
        <EmptyState icon={Inbox} title="No documents" description="Nothing matches these filters." />
      ) : (
        <div className="overflow-hidden rounded-xl border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Document</TableHead>
                {hr.scope !== "self" && <TableHead className="hidden md:table-cell">Person</TableHead>}
                <TableHead className="hidden sm:table-cell">Type</TableHead>
                <TableHead className="hidden sm:table-cell">Date</TableHead>
                <TableHead className="text-right"><span className="sr-only">Download</span></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {docs.slice(0, 80).map((d) => (
                <TableRow key={d.id}>
                  <TableCell>
                    <span className="flex items-center gap-2.5">
                      <FileText className="size-4 shrink-0 text-muted-foreground" />
                      <span className="min-w-0">
                        <span className="block truncate font-medium">{d.title}</span>
                        <span className="block text-xs text-muted-foreground sm:hidden">{formatDate(d.date)}</span>
                      </span>
                    </span>
                  </TableCell>
                  {hr.scope !== "self" && (
                    <TableCell className="hidden md:table-cell">
                      <Link href={`/people/${d.employeeId}`} className="flex items-center gap-2 hover:underline">
                        <PersonAvatar person={people.get(d.employeeId)} size="xs" />
                        {people.name(d.employeeId)}
                      </Link>
                    </TableCell>
                  )}
                  <TableCell className="hidden sm:table-cell"><StatusPill dot={false}>{KIND_LABEL[d.kind]}</StatusPill></TableCell>
                  <TableCell className="hidden text-muted-foreground sm:table-cell">{formatDate(d.date)}</TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon-sm" aria-label={`Download ${d.title}`} onClick={() => toast.info(`Demo: ${d.title} (${formatSize(d.sizeKb)}) would download here`)}>
                      <Download />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {docs.length > 80 && <p className="border-t px-4 py-3 text-xs text-muted-foreground">Showing the 80 most recent of {docs.length}. Filter by person to see more.</p>}
        </div>
      )}
      <AddDocumentDialog open={addOpen} onOpenChange={setAddOpen} />
    </div>
  );
}

function AddDocumentDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const hr = useHr();
  const [employeeId, setEmployeeId] = useState("");
  const [title, setTitle] = useState("");
  const [kind, setKind] = useState<EmployeeDocument["kind"]>("letter");
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (!employeeId || !title.trim()) return;
            hr.addDocument({ employeeId, title: title.trim(), kind, sizeKb: 96 });
            toast.success("Document added", { description: "The employee has been notified." });
            setTitle("");
            setEmployeeId("");
            onOpenChange(false);
          }}
        >
          <DialogHeader>
            <DialogTitle>Add an HR document</DialogTitle>
            <DialogDescription>The employee sees it in their documents and gets a notification.</DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="doc-person">Employee</Label>
            <Select value={employeeId} onValueChange={setEmployeeId}>
              <SelectTrigger id="doc-person" className="h-9 w-full"><SelectValue placeholder="Choose someone" /></SelectTrigger>
              <SelectContent className="max-h-72">{hr.inScope.map((e) => <SelectItem key={e.id} value={e.id}>{fullName(e)}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-[1fr_9rem] gap-3">
            <div className="space-y-2">
              <Label htmlFor="doc-title">Title</Label>
              <Input id="doc-title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Salary review letter" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="doc-kind">Type</Label>
              <Select value={kind} onValueChange={(v) => setKind(v as EmployeeDocument["kind"])}>
                <SelectTrigger id="doc-kind" className="h-9 w-full"><SelectValue /></SelectTrigger>
                <SelectContent>{(Object.keys(KIND_LABEL) as EmployeeDocument["kind"][]).map((k) => <SelectItem key={k} value={k}>{KIND_LABEL[k]}</SelectItem>)}</SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={!employeeId || !title.trim()}>Add document</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
