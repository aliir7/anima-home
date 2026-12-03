import CabinetOfferSection from "@/components/shared/CabinetOfferSection";
import HeroSection from "@/components/shared/HeroSection";
import ExpertiseSection from "@/components/shared/Expertise/ExpertiseSection";
import { APP_DESCRIPTION } from "@/lib/constants";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "صفحه اصلی",
  description: APP_DESCRIPTION,
};
export const revalidate = 86400;

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <div className="container mx-auto flex flex-col gap-14 px-4 py-14 md:gap-20 md:px-6 md:py-20">
        <ExpertiseSection />
        <CabinetOfferSection />
      </div>
    </>
  );
}
