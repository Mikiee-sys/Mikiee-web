import Link from "next/link";
import type { ReactNode } from "react";
import { labels } from "../content/ui";
import { OpticalBackLink } from "./optical-back-link";

export function PlaceFrame({
  title,
  kicker,
  children,
}: {
  title: string;
  kicker: string;
  children: ReactNode;
}) {
  return (
    <>
      <a className="skip-link" href="#place-main">
        {labels.skip}
      </a>
      <header className="sticky top-0 z-30 border-b border-black/[0.06] bg-canvas/75 backdrop-blur-2xl backdrop-saturate-180 shadow-[inset_0_-1px_0_rgba(255,255,255,0.6)]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-2.5 sm:px-8">
          <div className="flex items-center gap-2.5">
            <Link
              href="/"
              className="inline-flex min-h-10 items-center gap-2 rounded-full px-2.5 font-sans text-[1.0625rem] font-semibold tracking-[-0.02em] text-ink transition-all duration-200 ease-[cubic-bezier(0.32,0.72,0,1)] hover:bg-black/[0.04] active:scale-[0.96]"
            >
              <span aria-hidden="true" className="flex items-center gap-1">
                <span className="size-2.5 rounded-full bg-primary" />
                <span className="size-2.5 rounded-full bg-accent" />
              </span>
              <span>Mikee</span>
            </Link>
            <OpticalBackLink href="/" label="返回首页" />
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/80 bg-white/65 px-3.5 py-1 text-xs font-medium text-ink ring-1 ring-black/[0.05] backdrop-blur-xl shadow-[0_1px_2px_rgba(0,0,0,0.04),inset_0_1px_0_rgba(255,255,255,0.8)]">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-primary" />
            {kicker}
          </span>
        </div>
      </header>
      <main
        id="place-main"
        tabIndex={-1}
        className="mx-auto w-full max-w-5xl px-5 py-10 sm:px-8 sm:py-12"
      >
        <h1 className="font-sans text-[clamp(1.75rem,3.6vw,2.5rem)] font-semibold leading-tight tracking-[-0.025em] text-ink">
          {title}
        </h1>
        {children}
      </main>
    </>
  );
}
