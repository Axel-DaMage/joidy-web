import type { Metadata, Viewport } from "next";
import { cookies } from "next/headers";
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

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  // The cookie is the source of truth for SSR: render the stored locale on
  // first paint instead of flashing Spanish until hydration.
  const langCookie = (await cookies()).get("joidy-lang")?.value;
  const lang = langCookie === "en" ? "en" : "es";
  return (
    <html
      lang={lang}
      className={`${firaCode.variable} ${inter.variable}`}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <body suppressHydrationWarning>
        <script
          dangerouslySetInnerHTML={{
            // Pre-paint fix for the legacy localStorage-only preference
            // (cookie still wins when both are present).
            __html: `try{var m=document.cookie.match(/(?:^|;\\s*)joidy-lang=(\\w+)/);var l=m?m[1]:localStorage.getItem('joidy-lang');if(l==='en'||l==='es')document.documentElement.lang=l}catch(e){}`,
          }}
        />
        <Providers initialLang={lang}>{children}</Providers>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
