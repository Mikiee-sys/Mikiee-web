import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { mission, slogan } from "@/shared/content/original";
import { CheckinSessionProvider } from "@/modules/daily";
import { CommunitySessionProvider } from "@/modules/community";
import { BetaFeedbackProvider } from "@/modules/feedback";
import {
  BadgeUnlockProvider,
  DailySkinLogProvider,
  PreviewProvider,
  RecordDraftProvider,
} from "@/modules/skin";
import { LiquidPageTransitionProvider } from "@/shared/components/liquid-page-transition";
import { MotionProvider } from "@/shared/components/motion-provider";
import "./globals.css";

const sans = localFont({
  src: [
    { path: "../fonts/noto-sans-sc-400.woff2", weight: "400", style: "normal" },
    { path: "../fonts/noto-sans-sc-700.woff2", weight: "700", style: "normal" },
  ],
  display: "swap",
  variable: "--font-app-sans",
  fallback: [
    "PingFang SC",
    "Microsoft YaHei",
    "Noto Sans CJK SC",
    "WenQuanYi Micro Hei",
    "sans-serif",
  ],
  adjustFontFallback: false,
});

const serif = localFont({
  src: "../fonts/noto-serif-sc-700.woff2",
  weight: "700",
  display: "swap",
  variable: "--font-app-serif",
  fallback: ["Songti SC", "STSong", "SimSun", "Noto Serif CJK SC", "serif"],
  adjustFontFallback: false,
});

export const metadata: Metadata = {
  title: `Serein · 静露 — ${slogan}`,
  description: mission,
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  // Matches --canvas-cream in globals.css (meta theme-color requires a literal string).
  themeColor: "#fdfcf5",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="zh-Hans"
      data-scroll-behavior="smooth"
      className={`${sans.variable} ${serif.variable} h-full`}
    >
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Bodoni+Moda:opsz,wght@6..96,400;6..96,500;6..96,600&family=DM+Sans:wght@400;500;600&family=Geist+Mono:wght@400;500;600&family=Noto+Serif+SC:wght@400;600&display=swap"
        />
      </head>
      <body className="min-h-full bg-cream font-sans text-ink antialiased">
        <RecordDraftProvider>
          <DailySkinLogProvider>
            <CheckinSessionProvider>
              <CommunitySessionProvider>
                <PreviewProvider>
                  <BetaFeedbackProvider>
                    <MotionProvider>
                      <BadgeUnlockProvider>
                        <LiquidPageTransitionProvider>
                          {children}
                        </LiquidPageTransitionProvider>
                      </BadgeUnlockProvider>
                    </MotionProvider>
                  </BetaFeedbackProvider>
                </PreviewProvider>
              </CommunitySessionProvider>
            </CheckinSessionProvider>
          </DailySkinLogProvider>
        </RecordDraftProvider>
      </body>
    </html>
  );
}
