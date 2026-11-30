import Footer from "@/components/shared/Footer/Footer";
import Header from "@/components/shared/Header/Header";
import { APP_DESCRIPTION } from "@/lib/constants";
import { Metadata } from "next";

export const metadata: Metadata = {
  description:
    `${APP_DESCRIPTION}` ||
    "انیما هوم؛ طراحی و اجرای تخصصی دکوراسیون داخلی، کمد، کابینت و تی‌وی‌وال با متریال روز و کیفیت بالا.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="flex min-h-dvh flex-col pb-[calc(6rem+env(safe-area-inset-bottom,0px))] md:pb-0">
      <Header />

      <main className="container mx-auto flex-1 px-4 md:px-6" aria-label="محتوای اصلی">
        {children}
      </main>
      <Footer />
    </div>
  );
}
