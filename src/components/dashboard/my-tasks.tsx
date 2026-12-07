"use client";

import Link from "next/link";
import { useState, type FormEvent, type ReactNode } from "react";
import { CheckCircle2, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { EmptyState } from "@/components/common/page";
import { PRIORITY, StatusPill } from "@/components/common/status";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { Priority, Task } from "@/data/types";
import { dayFromNow, daysUntil, friendlyDay } from "@/lib/dates";
import { useProjects, useTasks } from "@/lib/services/projects";
import { cn } from "@/lib/utils";

export function TaskRow({ task, onToggle, onRemove, showProject = true, trailing }: { task: Task; onToggle?: () => void; onRemove?: () => void; showProject?: boolean; trailing?: ReactNode }) {
  const projects = useProjects();
  const project = task.projectId ? projects.get(task.projectId) : undefined;
  const overdue = !task.done && daysUntil(task.due) < 0;
  const id = `task-${task.id}`;
  return (
    <li className="group flex items-start gap-3 py-2.5">
      <Checkbox id={id} checked={task.done} onCheckedChange={onToggle} disabled={!onToggle} className="mt-0.5" aria-label={`Mark "${task.title}" as ${task.done ? "not done" : "done"}`} />
      <div className="min-w-0 flex-1">
        <label htmlFor={id} className={cn("block cursor-pointer text-sm", task.done && "text-muted-foreground line-through")}>
          {task.title}
        </label>
        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
          <span className={cn(overdue && "font-medium text-danger")}>{overdue ? "Overdue · " : ""}{friendlyDay(task.due)}</span>
          {showProject && project && project !== "denied" && (
            <>
              <span aria-hidden>·</span>
              <Link href={`/projects/${project.id}`} className="hover:text-foreground hover:underline">{project.name}</Link>
            </>
          )}
        </div>
      </div>
      {!task.done && task.priority !== "medium" && task.priority !== "low" && <StatusPill tone={PRIORITY[task.priority].tone}>{PRIORITY[task.priority].label}</StatusPill>}
      {trailing}
      {onRemove && (
        <Button variant="ghost" size="icon-xs" className="opacity-0 group-hover:opacity-100 focus-visible:opacity-100" aria-label={`Delete "${task.title}"`} onClick={onRemove}>
          <Trash2 />
        </Button>
      )}
    </li>
  );
}

export function MyTasks() {
  const tasks = useTasks();
  const projects = useProjects();
  const [title, setTitle] = useState("");
  const [due, setDue] = useState(dayFromNow(1));
  const [priority, setPriority] = useState<Priority>("medium");
  const [projectId, setProjectId] = useState("none");
  const [showDone, setShowDone] = useState(false);

  const open = tasks.mine.filter((t) => !t.done);
  const done = tasks.mine.filter((t) => t.done);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    tasks.add({ title: title.trim(), due, priority, projectId: projectId === "none" ? null : projectId });
    toast.success("Task added");
    setTitle("");
    setPriority("medium");
  };

  return (
    <div>
      <form onSubmit={submit} className="mb-3 space-y-2">
        <div className="flex gap-2">
          <label htmlFor="new-task" className="sr-only">New task</label>
          <Input id="new-task" placeholder="Add a task…" value={title} onChange={(e) => setTitle(e.target.value)} className="h-9 flex-1" />
          <Button type="submit" className="h-9 shrink-0" disabled={!title.trim()}>
            <Plus /> Add
          </Button>
        </div>
        <div className="flex flex-wrap gap-2">
          <label htmlFor="new-task-due" className="sr-only">Due date</label>
          <Input id="new-task-due" type="date" value={due} onChange={(e) => setDue(e.target.value)} className="h-8 w-[9.5rem]" required />
          <Select value={priority} onValueChange={(v) => setPriority(v as Priority)}>
            <SelectTrigger className="w-36" aria-label="Priority"><SelectValue /></SelectTrigger>
            <SelectContent>
              {(["low", "medium", "high", "urgent"] as Priority[]).map((p) => <SelectItem key={p} value={p}>{PRIORITY[p].label} priority</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={projectId} onValueChange={setProjectId}>
            <SelectTrigger className="w-36" aria-label="Project"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="none">No project</SelectItem>
              {projects.list.filter((p) => p.status !== "completed").map((p) => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      </form>
      {open.length === 0 ? (
        <EmptyState icon={CheckCircle2} title="Nothing left to do" description="Add a task above, or enjoy the quiet." className="py-8" />
      ) : (
        <ul className="divide-y">
          {open.map((t) => (
            <TaskRow key={t.id} task={t} onToggle={() => { tasks.toggle(t.id); toast.success("Task completed", { action: { label: "Undo", onClick: () => tasks.toggle(t.id) } }); }} onRemove={() => tasks.remove(t.id)} />
          ))}
        </ul>
      )}
      {done.length > 0 && (
        <div className="mt-2 border-t pt-2">
          <Button variant="ghost" size="sm" onClick={() => setShowDone((s) => !s)} aria-expanded={showDone}>
            {showDone ? "Hide" : "Show"} completed ({done.length})
          </Button>
          {showDone && (
            <ul className="divide-y">
              {done.map((t) => <TaskRow key={t.id} task={t} onToggle={() => tasks.toggle(t.id)} onRemove={() => tasks.remove(t.id)} />)}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
