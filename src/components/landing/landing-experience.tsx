"use client";

import * as React from "react";
import { ModuleCards } from "@/components/landing/module-cards";
import { PublicWorkspace } from "@/components/landing/public-workspace";
import type { WorkspaceTab } from "@/lib/landing/public-analysis";

export function LandingExperience() {
  const [selectedTab, setSelectedTab] = React.useState<WorkspaceTab>("breakdown");

  const handleSelectModule = (tab: WorkspaceTab) => {
    setSelectedTab(tab);
    const workspace = document.getElementById("workspace");
    if (!workspace) return;
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    workspace.scrollIntoView({
      behavior: prefersReducedMotion ? "auto" : "smooth",
      block: "start",
    });
  };

  return (
    <>
      <ModuleCards onSelect={handleSelectModule} />
      <PublicWorkspace activeTab={selectedTab} onTabChange={setSelectedTab} />
    </>
  );
}
