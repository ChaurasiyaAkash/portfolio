import React from "react";
import {
  getAdminPreviewState,
  getPortfolioSnapshot,
  isSectionLive,
} from "@/lib/data/repository";
import { CvViewerClient } from "@/components/cv/CvViewerClient";

export const metadata = {
  title: "Academic CV",
  description:
    "Live Academic CV and printable dossier of Akash Chaurasia for July 2027 PhD applications.",
};

export const dynamic = "force-dynamic";

export default async function CvPage() {
  const { previewHidden } = await getAdminPreviewState();
  const snapshot = await getPortfolioSnapshot({ includeHidden: previewHidden });

  const academicCv =
    snapshot.cvVersions.find(
      (v) => v.doc_type === "academic_cv" && v.is_active
    ) ?? null;
  const industryResume =
    snapshot.cvVersions.find(
      (v) => v.doc_type === "industry_resume" && v.is_active
    ) ?? null;

  const showDualToggle =
    isSectionLive(snapshot.siteSections, "industry_resume_toggle", previewHidden) &&
    Boolean(academicCv?.file_url) &&
    Boolean(industryResume?.file_url);

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:py-16">
      <CvViewerClient
        snapshot={snapshot}
        academicCv={academicCv}
        industryResume={industryResume}
        showDualToggle={showDualToggle}
      />
    </div>
  );
}
