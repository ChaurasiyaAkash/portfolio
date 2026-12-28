import {
  getAdminPreviewState,
  getPortfolioSnapshot,
} from "@/lib/data/repository";
import { HomeExperienceClient } from "@/components/home/HomeExperienceClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { previewHidden } = await getAdminPreviewState();
  const snapshot = await getPortfolioSnapshot({ includeHidden: previewHidden });

  return <HomeExperienceClient snapshot={snapshot} />;
}
