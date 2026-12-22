import type { ReactNode } from "react";
import { OpticalBackLink } from "./optical-back-link";
import { labels } from "../content/ui";

export function PlaceFrame({
  title,
  kicker,
  rightAction,
  children,
}: {
  title: string;
  kicker: string;
  rightAction?: ReactNode;
  children: ReactNode;
}) {
  return (
    <>
      <a className="skip-link" href="#place-main">
        {labels.skip}
      </a>
      <header className="sticky top-0 z-30 border-b border-black/[0.06] bg-canvas/75 backdrop-blur-2xl backdrop-saturate-180 shadow-[inset_0_-1px_0_rgba(255,255,255,0.6)]">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-5 py-2.5 sm:px-8">
          <OpticalBackLink href="/" label="返回首页" />
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/80 bg-white/65 px-3.5 py-1 text-xs font-medium text-ink ring-1 ring-black/[0.05] backdrop-blur-xl shadow-[0_1px_2px_rgba(0,0,0,0.04),inset_0_1px_0_rgba(255,255,255,0.8)]">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-primary" />
              {kicker}
            </span>
            {rightAction}
          </div>
        </div>
      </header>
      <main
        id="place-main"
        tabIndex={-1}
        className="apple-enter mx-auto w-full max-w-5xl px-5 py-10 sm:px-8 sm:py-12"
      >
        <h1 className="font-sans text-[clamp(1.75rem,4vw,2.75rem)] font-semibold leading-tight tracking-[-0.025em] text-ink">
          {title}
        </h1>
        {children}
      </main>
    </>
  );
}
