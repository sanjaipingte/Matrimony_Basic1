import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { SITE_CONFIG } from "@/config/site";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { PwaRegistrar } from "@/components/pwa/PwaRegistrar";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-cormorant",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_CONFIG.siteUrl),
  title: {
    default: `${SITE_CONFIG.brandName} — ${SITE_CONFIG.tagline}`,
    template: `%s | ${SITE_CONFIG.brandName}`,
  },
  description: SITE_CONFIG.homepageSubheadline,
  applicationName: SITE_CONFIG.brandName,
  keywords: [
    "SAANJH Matrimony",
    "privacy-first matrimony",
    "Indian matchmaking",
    "remarriage matrimony India",
    "assisted matchmaking Pune",
    "family-managed matrimony",
    "mutual consent matrimony",
  ],
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: SITE_CONFIG.brandName,
    title: `${SITE_CONFIG.brandName} — ${SITE_CONFIG.homepageHeadline}`,
    description: SITE_CONFIG.homepageSubheadline,
    images: [
      {
        url: "/images/hero-traditional-couple.jpg",
        width: 296,
        height: 497,
        alt: "SAANJH Matrimony editorial portrait",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_CONFIG.brandName} — ${SITE_CONFIG.homepageHeadline}`,
    description: SITE_CONFIG.homepageSubheadline,
    images: ["/images/hero-traditional-couple.jpg"],
  },
};

export const viewport: Viewport = {
  themeColor: "#553C37",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${plusJakarta.variable}`}
    >
      <body className="flex min-h-screen flex-col bg-ivory-light text-charcoal">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-burgundy focus:px-5 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-white focus:shadow-lg"
        >
          Skip to main content
        </a>
        <Header />
        <main id="main-content" className="flex-1">
          {children}
        </main>
        <Footer />
        <PwaRegistrar />
      </body>
    </html>
  );
}
