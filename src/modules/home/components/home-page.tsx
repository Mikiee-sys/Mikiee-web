import Link from "next/link";
import { OpenPreviewButton } from "@/modules/skin";
import { labels } from "@/shared/content/ui";
import { HomeDeck } from "./home-deck";
import { SereinLogo } from "./serein-logo";

const navLinkClass =
  "font-serein-ui inline-flex min-h-11 items-center px-2 text-sm text-ink-black transition-colors duration-300 hover:underline hover:decoration-ink-black hover:underline-offset-4";

export function HomePage() {
  return (
    <div id="top" className="min-h-screen bg-canvas-cream text-ink-black">
      <a className="skip-link" href="#main">
        {labels.skip}
      </a>

      <header className="fixed inset-x-0 top-0 z-[80] border-b border-sandstone bg-canvas-cream/92 backdrop-blur-md">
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

      <main id="main" tabIndex={-1} className="bg-canvas-cream">
        <HomeDeck />
      </main>
    </div>
  );
}
