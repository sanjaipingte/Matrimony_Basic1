import type { Metadata, Viewport } from "next";
import { Inter, Nunito, Open_Sans } from "next/font/google";
import "./globals.css";
import { SITE_CONFIG } from "@/config/site";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { PwaRegistrar } from "@/components/pwa/PwaRegistrar";

// Self-hosted Google Font fallbacks paired with Congenial, Verdana Pro, and Aptos Body
const congenialFallback = Nunito({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-congenial-fallback",
  display: "swap",
});

const verdanaProFallback = Open_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-verdana-fallback",
  display: "swap",
});

const aptosBodyFallback = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-aptos-fallback",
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
      data-scroll-behavior="smooth"
      className={`${congenialFallback.variable} ${verdanaProFallback.variable} ${aptosBodyFallback.variable}`}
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
