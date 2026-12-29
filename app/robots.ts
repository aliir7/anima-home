import type { MetadataRoute } from "next";
import { ROOT_URL } from "@/lib/constants";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/"],
        disallow: [
          "/admin",
          "/admin/*",
          "/sign-in",
          "/sign-up",
          "/reset-password",
          "/forgot-password",
          "/verify-email",
          "/my-account",
          "/my-account/*",
        ],
      },
    ],
    sitemap: `${ROOT_URL}/sitemap.xml`,
  };
}
