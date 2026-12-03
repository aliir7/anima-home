import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { APP_DESCRIPTION, APP_NAME, ROOT_URL } from "@/lib/constants";
import openGraphImg from "@/public/opengraph-image.png";

import { ThemeProvider } from "next-themes";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/Toaster";
import SchemaScript from "@/components/shared/SchemaScript";

const dastkhat = localFont({
  src: "./fonts/DastkhatFaNum-Variable.woff2",
  weight: "400 700",
  variable: "--font-dastkhat",
  display: "swap",
  preload: true,
});

export const metadata: Metadata = {
  title: {
    template: `آنیما هوم | %s`,
    default: APP_NAME,
  },
  description: `${APP_DESCRIPTION}`,

  icons: {
    icon: "/favicon.ico",
    apple: "/apple-touch-icon.png",
  },
  keywords: [
    "آنیماهوم",
    "دکوراسیون داخلی",
    "کابینت",
    "کمد دیواری",
    "تی وی وال",
  ],
  applicationName: APP_NAME,
  metadataBase: new URL(ROOT_URL),
  openGraph: {
    title: {
      template: `آنیما هوم - %s`,
      default: APP_NAME,
    },

    description: `${APP_DESCRIPTION}`,
    images: [
      {
        url: openGraphImg.src,
        width: 1200,
        height: 630,
        alt: APP_NAME,
      },
    ],

    url: `${ROOT_URL}`,
    siteName: APP_NAME,

    locale: "fa_IR",
    type: "website",
  },

  twitter: {
    card: "summary_large_image",
    images: [`${openGraphImg.src}`],
    title: APP_NAME,
    description: APP_DESCRIPTION,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      className={dastkhat.variable}
      lang="fa"
      dir="rtl"
      suppressHydrationWarning={true}
      data-scroll-behavior="smooth"
    >
      <head>
        <SchemaScript />
      </head>
      <body className="font-sans font-normal scroll-smooth">
        <TooltipProvider>
          <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
            {children}

            <Toaster />
          </ThemeProvider>
        </TooltipProvider>
      </body>
    </html>
  );
}
