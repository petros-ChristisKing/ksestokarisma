import type { MetadataRoute } from "next";
import { COMING_SOON } from "@/lib/config";

export default function robots(): MetadataRoute.Robots {
  if (COMING_SOON) {
    return { rules: { userAgent: "*", disallow: "/" } };
  }
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/katastima-mou", "/diaxeirisi", "/eisodos", "/auth", "/*?q=", "/*&q="],
    },
    sitemap: "https://ksestokarisma.gr/sitemap.xml",
  };
}
