"use client";

import { SubNav } from "@/components/common/page";

export function PeopleNav() {
  return (
    <SubNav
      items={[
        { href: "/people", label: "Directory", exact: true },
        { href: "/people/org-chart", label: "Organisation chart" },
        { href: "/people/teams", label: "Teams" },
      ]}
    />
  );
}
