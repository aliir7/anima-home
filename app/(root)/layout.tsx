import Footer from "@/components/shared/Footer/Footer";
import Header from "@/components/shared/Header/Header";
import SchemaScript from "@/components/shared/SchemaScript";
import { PublicMain } from "@/components/shared/Header/PublicShell";
import { APP_DESCRIPTION } from "@/lib/constants";
import type { Metadata } from "next";

export const metadata: Metadata = { description: APP_DESCRIPTION };

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div data-public-layout="true" className="relative flex min-h-dvh flex-col pb-[calc(6rem+env(safe-area-inset-bottom,0px))] md:pb-0">
      <SchemaScript />
      <Header />
      <PublicMain>{children}</PublicMain>
      <Footer />
    </div>
  );
}
