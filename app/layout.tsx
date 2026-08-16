import type { Metadata } from "next";
import { Fraunces, Manrope } from "next/font/google";
import "@/lib/env";
import { getCurrentUser } from "@/lib/auth";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Providers } from "@/components/providers";
import { GoogleAnalytics } from "@/components/shared/google-analytics";
import { CookieConsent } from "@/components/shared/cookie-consent";
import "./globals.css";

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  display: "swap",
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "DeskNest — Stylish Paper Desk Organizers",
    template: "%s · DeskNest",
  },
  description:
    "DeskNest makes beautiful, eco-friendly paper desk organizers with elegant gold accents. Multi-compartment organizers that keep your workspace calm, organized and perfectly on-brand.",
  keywords: [
    "paper desk organizer",
    "eco friendly desk organizer",
    "desk accessories",
    "paper organizer",
    "work from home",
  ],
  openGraph: {
    title: "DeskNest — Stylish Paper Desk Organizers",
    description:
      "Beautifully crafted paper desk organizers that keep your workspace calm, organized, and perfectly on-brand.",
    type: "website",
  },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const session = await getCurrentUser().catch(() => null);

  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${manrope.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="flex min-h-full flex-col bg-background text-foreground">
        <GoogleAnalytics />
        <Navbar session={session} />
        <main className="flex-1">
          <Providers>{children}</Providers>
        </main>
        <Footer />
        <CookieConsent />
      </body>
    </html>
  );
}
