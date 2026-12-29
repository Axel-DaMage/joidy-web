import type { Metadata, Viewport } from "next";
import { Fira_Code, Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { SITE_NAME, SITE_URL } from "@/lib/site";

const firaCode = Fira_Code({
  subsets: ["latin"],
  variable: "--font-fira-code",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Joidy — Self-Hosted PKM & Productivity",
    template: `%s — ${SITE_NAME}`,
  },
  description:
    "Joidy is a private, self-hosted workspace unifying notes, goals, calendar, mail, and timers — with XP, streaks, and gamification built in. Obsidian vault sync optional.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Joidy — Self-Hosted PKM + Gamification",
    description: "A private workspace where your notes, goals, and habits grow with you",
    url: SITE_URL,
    siteName: SITE_NAME,
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Joidy — Self-Hosted PKM + Gamification",
    description: "A private workspace where your notes, goals, and habits grow with you",
  },
};

export const viewport: Viewport = {
  themeColor: "#000000",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="es"
      className={`${firaCode.variable} ${inter.variable}`}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <body suppressHydrationWarning>
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(localStorage.getItem('joidy-lang')==='en'){document.documentElement.lang='en'}}catch(e){}`,
          }}
        />
        <Providers>{children}</Providers>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
