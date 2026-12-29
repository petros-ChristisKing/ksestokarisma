import type { Metadata } from "next";

export const SITE_URL = "https://ksestokarisma.gr";
export const SITE_NAME = "Ξεστοκάρισμα";
export const DEFAULT_SHARE_IMAGE = "/og.png";

/**
 * What Viber, Facebook and Google show when a page is shared.
 * Next.js replaces the whole openGraph block per page, so every page builds it here.
 */
export function shareMetadata(opts: {
  title: string;
  description: string;
  path: string;
  image?: string | null;
  /** Off for the site-wide defaults, so every page doesn't claim to be the home page. */
  canonical?: boolean;
}): Pick<Metadata, "openGraph" | "twitter" | "alternates"> {
  const images = [opts.image ?? DEFAULT_SHARE_IMAGE];
  return {
    ...(opts.canonical === false ? {} : { alternates: { canonical: opts.path } }),
    openGraph: {
      type: "website",
      locale: "el_GR",
      siteName: SITE_NAME,
      url: opts.path,
      title: opts.title,
      description: opts.description,
      images,
    },
    twitter: { card: "summary_large_image", title: opts.title, description: opts.description, images },
  };
}
