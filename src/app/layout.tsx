import type { Metadata, Viewport } from "next";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { cookies } from "next/headers";
import { shareMetadata } from "@/lib/seo";
import { TEXT_SIZE_COOKIE, TEXT_SIZES, textSizeIndex } from "@/lib/text-size";

const title = "Ξεστοκάρισμα | Προσφορές από τα μαγαζιά της περιοχής σου";
const description =
  "Προσφορές και ξεστοκαρίσματα από φυσικά καταστήματα σε Κορινθία και Αργολίδα. Δες την τιμή, πήγαινε στο μαγαζί.";

export const metadata: Metadata = {
  metadataBase: new URL("https://ksestokarisma.gr"),
  title: { default: title, template: "%s | Ξεστοκάρισμα" },
  description,
  ...shareMetadata({ title, description, path: "/", canonical: false }),
};

export const viewport: Viewport = {
  themeColor: "#c8102e",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const size = textSizeIndex((await cookies()).get(TEXT_SIZE_COOKIE)?.value);
  return (
    <html lang="el" className="h-full antialiased" style={size ? { fontSize: TEXT_SIZES[size] } : undefined}
      data-size={size || undefined}
    >
      <body className="flex min-h-full flex-col">
        <a
          href="#periexomeno"
          className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-ink focus:px-4 focus:py-3 focus:font-semibold focus:text-white"
        >
          Μετάβαση στο περιεχόμενο
        </a>
        <SiteHeader />
        <main id="periexomeno" tabIndex={-1} className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 outline-none">
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
