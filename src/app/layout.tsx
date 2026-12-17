import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { mission, slogan } from "@/shared/content/original";
import { CheckinSessionProvider } from "@/modules/daily";
import { CommunitySessionProvider } from "@/modules/community";
import {
  DailySkinLogProvider,
  PreviewProvider,
  RecordDraftProvider,
} from "@/modules/skin";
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
  title: slogan,
  description: mission,
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  // Matches --color-canvas in globals.css (meta theme-color requires a literal string).
  themeColor: "#fcfbf9",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="zh-Hans" className={`${sans.variable} ${serif.variable} h-full`}>
      <body className="min-h-full bg-canvas font-sans text-ink antialiased">
        <RecordDraftProvider>
          <DailySkinLogProvider>
            <CheckinSessionProvider>
              <CommunitySessionProvider>
                <PreviewProvider>{children}</PreviewProvider>
              </CommunitySessionProvider>
            </CheckinSessionProvider>
          </DailySkinLogProvider>
        </RecordDraftProvider>
      </body>
    </html>
  );
}
