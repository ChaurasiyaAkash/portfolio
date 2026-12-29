import React from "react";
import {
  getAdminPreviewState,
  getPortfolioSnapshot,
} from "@/lib/data/repository";
import { ProjectsClient } from "@/components/projects/ProjectsClient";

export const metadata = {
  title: "Projects & 3D Archive",
  description:
    "Interactive 3D book archive of Akash Chaurasiya's projects and research papers — scroll, shelve, pull out, turn 360°, and open to read.",
};

export const dynamic = "force-dynamic";

export default async function ProjectsPage() {
  const { previewHidden } = await getAdminPreviewState();
  const snapshot = await getPortfolioSnapshot({ includeHidden: previewHidden });

  return (
    <ProjectsClient
      projects={snapshot.projects}
      publications={snapshot.publications}
    />
  );
}
