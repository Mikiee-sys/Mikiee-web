"use client";

import Link from "next/link";
import { useState } from "react";
import { OpenPreviewButton } from "@/modules/skin";
import { labels } from "@/shared/content/ui";
import { HomeDeck } from "./home-deck";
import { SereinLogo } from "./serein-logo";

const HEADER_CHAPTER_SURFACES = [
  "border-home-hairline bg-chapter-01/78",
  "border-chapter-02-accent/30 bg-chapter-02/80",
  "border-chapter-03-accent/30 bg-chapter-03/80",
  "border-chapter-04-accent/30 bg-chapter-04/80",
  "border-chapter-05-accent/30 bg-chapter-05/80",
  "border-chapter-06-accent/30 bg-chapter-06/82",
] as const;

const navLinkClass =
  "font-serein-ui inline-flex min-h-11 items-center px-2 text-sm text-home-muted transition-colors duration-500 hover:text-home-ink";

export function HomePage() {
  const [activeChapter, setActiveChapter] = useState(0);
  const headerSurface =
    HEADER_CHAPTER_SURFACES[activeChapter] ?? HEADER_CHAPTER_SURFACES[0];

  return (
    <div id="top" className="min-h-screen bg-chapter-01 text-home-ink">
      <a className="skip-link" href="#main">
        {labels.skip}
      </a>

      <header
        className={`fixed inset-x-0 top-0 z-[80] border-b backdrop-blur-xl transition-colors duration-500 ${headerSurface}`}
      >
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-6 py-2.5 lg:h-[4.5rem] lg:px-12">
          <a href="#top" className="inline-flex min-h-11 items-center">
            <SereinLogo />
          </a>

          <nav
            aria-label={labels.nav}
            className="order-last flex w-full flex-wrap items-center gap-x-4 md:order-none md:w-auto md:gap-6"
          >
            <a href="#about" className={navLinkClass}>
              认识 Serein
            </a>
            <Link href="/checkin" className={navLinkClass}>
              日常生活
            </Link>
            <Link href="/trends" className={navLinkClass}>
              同步趋势
            </Link>
            <Link href="/community" className={navLinkClass}>
              社区分享
            </Link>
            <Link href="/skin" className={navLinkClass}>
              皮肤管理
            </Link>
          </nav>

          <OpenPreviewButton className="font-serein-ui shrink-0 !rounded-full !bg-home-ink px-5 py-2.5 text-sm font-medium !text-home-linen shadow-soft transition-colors duration-500 hover:!bg-home-muted">
            {labels.start}
          </OpenPreviewButton>
        </div>
      </header>

      <main id="main" tabIndex={-1} className="bg-chapter-01">
        <HomeDeck onActiveChapterChange={setActiveChapter} />
      </main>
    </div>
  );
}
