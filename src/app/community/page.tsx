import type { Metadata } from "next";
import {
  CommunityHeroSection,
  FinalCTASection,
  Footer,
  MissionSection,
  ResourcesSection,
} from "@/components";
import { APP_NAME } from "@/constants";
import { ROUTES } from "@/lib/routes";

export const metadata: Metadata = {
  title: `Community | ${APP_NAME}`,
  description:
    "What Pet Pod believes about rehoming, and practical advice for people giving up a pet and people adopting one.",
  alternates: { canonical: ROUTES.community },
};

export default function CommunityPage() {
  return (
    <main className="min-h-screen">
      <CommunityHeroSection />
      <MissionSection />
      <ResourcesSection />
      <FinalCTASection />
      <Footer />
    </main>
  );
}
