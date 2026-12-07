import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminDepartmentsView } from "@/components/admin/admin-views";
import { ContentSkeleton } from "@/components/shell/skeletons";

export const metadata: Metadata = { title: "Departments" };

// Content renders on the client from the local demo store, so there is no
// server segment for instant-navigation validation to check.
export const instant = false;

export default function Page() {
  return (
    <Suspense fallback={<ContentSkeleton />}>
      <AdminDepartmentsView />
    </Suspense>
  );
}
