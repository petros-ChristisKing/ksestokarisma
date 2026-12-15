import type { Metadata, Viewport } from "next";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

export const metadata: Metadata = {
  metadataBase: new URL("https://ksestokarisma.gr"),
  title: {
    default: "Ξεστοκάρισμα | Προσφορές από τα μαγαζιά της περιοχής σου",
    template: "%s | Ξεστοκάρισμα",
  },
  description:
    "Προσφορές και ξεστοκαρίσματα από φυσικά καταστήματα σε Κορινθία και Αργολίδα. Δες την τιμή, πήγαινε στο μαγαζί.",
};

export const viewport: Viewport = {
  themeColor: "#c8102e",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="el" className="h-full antialiased">
      <body className="flex min-h-full flex-col">
        <SiteHeader />
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
