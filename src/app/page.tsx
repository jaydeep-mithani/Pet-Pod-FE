import type { Metadata } from "next";
import {
  HeroSection,
  LivePetsPreviewSection,
  HowItWorksSection,
  WhyNoMoneySection,
  FinalCTASection,
  Footer,
} from "@/components";
import { ROUTES } from "@/lib/routes";

export const revalidate = 60;

export const metadata: Metadata = {
  alternates: { canonical: ROUTES.home },
};

export default function Home() {
  return (
    <main className="min-h-screen bg-white">
      <HeroSection />
      <LivePetsPreviewSection />
      <HowItWorksSection />
      <WhyNoMoneySection />
      <FinalCTASection />
      <Footer />
    </main>
  );
}
