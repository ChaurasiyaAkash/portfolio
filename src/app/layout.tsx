import type { Metadata } from "next";
import {
  Inter,
  Newsreader,
  JetBrains_Mono,
  Caveat,
  Inter_Tight,
  Rubik,
} from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { PortfolioProvider } from "@/components/providers/PortfolioProvider";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { AdminPreviewBar } from "@/components/layout/AdminPreviewBar";
import { GlobalPixelBackground } from "@/components/layout/GlobalPixelBackground";
import {
  getAdminPreviewState,
  getPortfolioSnapshot,
} from "@/lib/data/repository";
import { getAnalyticsConfig } from "@/lib/analytics/adapter";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const newsreader = Newsreader({
  subsets: ["latin"],
  variable: "--font-serif",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

const caveat = Caveat({
  subsets: ["latin"],
  weight: ["700"],
  variable: "--font-caveat",
  display: "swap",
});

const interTight = Inter_Tight({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-tight",
  display: "swap",
});

const rubik = Rubik({
  subsets: ["latin"],
  weight: ["500", "800"],
  variable: "--font-rubik",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const snapshot = await getPortfolioSnapshot({ includeHidden: false });
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://chaurasiyaakash.github.io";

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: snapshot.profile.seo_meta.title_suffix,
      template: `%s | ${snapshot.profile.name}`,
    },
    description: snapshot.profile.seo_meta.description,
    icons: {
      icon: "/images/ac-logo.jpg",
      shortcut: "/images/ac-logo.jpg",
      apple: "/images/ac-logo.jpg",
    },
    openGraph: {
      title: snapshot.profile.seo_meta.title_suffix,
      description: snapshot.profile.seo_meta.description,
      type: "website",
      siteName: `${snapshot.profile.name} Portfolio`,
    },
    twitter: {
      card: "summary_large_image",
      title: snapshot.profile.seo_meta.title_suffix,
      description: snapshot.profile.seo_meta.description,
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [{ isAdmin, previewHidden }, snapshot] = await Promise.all([
    getAdminPreviewState(),
    getPortfolioSnapshot({ includeHidden: false }),
  ]);

  const analytics = getAnalyticsConfig();

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${newsreader.variable} ${jetbrainsMono.variable} ${caveat.variable} ${interTight.variable} ${rubik.variable}`}
    >
      <body className="min-h-screen bg-bg text-ink antialiased">
        <PortfolioProvider
          enable3D={snapshot.profile.feature_flags.enable3D}
          defaultAcademic={snapshot.profile.feature_flags.showQuickAcademicDefault}
        >
          <GlobalPixelBackground />
          {isAdmin && (
            <AdminPreviewBar initialPreviewHidden={previewHidden} />
          )}
          <Navbar name={snapshot.profile.name} />
          <main className="min-h-[calc(100vh-14rem)]">{children}</main>
          <Footer profile={snapshot.profile} />
        </PortfolioProvider>

        {analytics.provider === "umami" && analytics.umamiSrc && analytics.umamiId && (
          <Script
            src={analytics.umamiSrc}
            data-website-id={analytics.umamiId}
            strategy="afterInteractive"
          />
        )}
      </body>
    </html>
  );
}
