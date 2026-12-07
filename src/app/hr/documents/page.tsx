import type { Metadata } from "next";
import { Suspense } from "react";
import { HrDocumentsView } from "@/components/hr/hr-documents-view";
import { ContentSkeleton } from "@/components/shell/skeletons";

export const metadata: Metadata = { title: "HR documents" };

// Content renders on the client from the local demo store, so there is no
// server segment for instant-navigation validation to check.
export const instant = false;

export default function Page() {
  return (
    <Suspense fallback={<ContentSkeleton />}>
      <HrDocumentsView />
    </Suspense>
  );
}
