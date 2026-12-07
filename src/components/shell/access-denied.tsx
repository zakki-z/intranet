"use client";

import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PERMISSIONS, ROLE_LABEL, ROLES, type Permission } from "@/lib/permissions";
import { useDemo } from "@/lib/services/core";

export function AccessDenied({ permission }: { permission: Permission }) {
  const { db, viewer } = useDemo();
  const meta = PERMISSIONS.find((p) => p.key === permission);
  const allowed = ROLES.filter((r) => db.permissions[permission][r]);

  return (
    <div className="mx-auto flex max-w-lg flex-col items-center py-16 text-center">
      <div className="mb-4 flex size-12 items-center justify-center rounded-full border bg-card">
        <ShieldAlert className="size-6" />
      </div>
      <p className="text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">Access denied</p>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight">You don&rsquo;t have access to this page</h1>
      <p className="mt-3 text-sm text-muted-foreground">
        Your role, <strong className="text-foreground">{ROLE_LABEL[viewer.role]}</strong>, does not have the permission &ldquo;{meta?.label ?? permission}&rdquo;.
        {allowed.length > 0 && <> It is currently granted to {allowed.map((r) => ROLE_LABEL[r]).join(", ")}.</>}
      </p>
      <p className="mt-2 text-sm text-muted-foreground">Ask an administrator, or use the role switcher in the top bar to try another role.</p>
      <div className="mt-6 flex gap-2">
        <Button asChild>
          <Link href="/">Back to dashboard</Link>
        </Button>
        {viewer.can("support.view") && (
          <Button variant="outline" asChild>
            <Link href="/support?new=request">Request access</Link>
          </Button>
        )}
      </div>
    </div>
  );
}
