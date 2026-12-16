import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Inter } from "next/font/google";
import "./globals.css";

const sans = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-sans",
});

const display = localFont({
  src: "./fonts/InterDisplay-Bold-Latin.woff2",
  weight: "700",
  style: "normal",
  display: "swap",
  variable: "--font-display",
  adjustFontFallback: "Arial",
  preload: true,
});

const mark = localFont({
  src: "./fonts/InterDisplay-Black-Latin.woff2",
  weight: "900",
  style: "normal",
  display: "swap",
  variable: "--font-mark",
  adjustFontFallback: "Arial",
  preload: false,
});

const SITE = "https://adskill.nik.co";
const TITLE = "Turn one product into a week of ad creative";
const DESCRIPTION =
  "Free Grok Bot skill from Nik Sharma. The process for paid social ads: angles, hooks, a locked packshot, and a claims check.";
const OG_IMAGE = `${SITE}/share/adskill.png`;
const OG_ALT =
  "Turn one product into a week of ad creative. Free Grok Bot skill from Nik Sharma, for the Triple Whale webinar on December 16, 2026.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: TITLE,
  description: DESCRIPTION,
  applicationName: "DTC ad creative engine",
  alternates: { canonical: SITE },
  openGraph: {
    type: "website",
    siteName: "Nik Sharma",
    title: TITLE,
    description: DESCRIPTION,
    url: SITE,
    locale: "en_US",
    images: [
      {
        url: OG_IMAGE,
        secureUrl: OG_IMAGE,
        width: 1200,
        height: 630,
        type: "image/png",
        alt: OG_ALT,
      },
    ],
    videos: [
      {
        url: `${SITE}/share/adskill.mp4`,
        secureUrl: `${SITE}/share/adskill.mp4`,
        type: "video/mp4",
        width: 1200,
        height: 630,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: OG_ALT }],
  },
  robots: { index: true, follow: true },
  formatDetection: { telephone: false, date: false, address: false, email: false },
};

export const viewport: Viewport = {
  themeColor: "#f4f1ec",
  colorScheme: "light",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${display.variable} ${mark.variable}`}>
      <body>
        <a className="skip" href="#get">
          Skip to the skill
        </a>
        {children}
      </body>
    </html>
  );
}
