import CabinetOfferSection from "@/components/shared/CabinetOfferSection";
import Divider from "@/components/shared/Divider";
import HeroSection from "@/components/shared/HeroSection";
import ServicesSection from "@/components/shared/Services/ServicesSection";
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
      <div className="container mx-auto space-y-8 px-4 py-8 md:space-y-10 md:px-6 md:py-12 lg:space-y-12">
        <Divider text="خدمات ما" />
        <ServicesSection />
        <Divider />
        <CabinetOfferSection />
      </div>
    </>
  );
}
