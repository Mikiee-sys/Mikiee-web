import type { ReactNode } from "react";
import { labels } from "../content/ui";
import { SiteTopBar, type TopNavSection } from "./site-top-bar";

export function PlaceFrame({
  title,
  kicker,
  backHref = "/",
  activeNav,
  rightAction,
  children,
}: {
  title: string;
  kicker: string;
  backHref?: string;
  activeNav?: TopNavSection;
  rightAction?: ReactNode;
  children: ReactNode;
}) {
  return (
    <>
      <a className="skip-link" href="#place-main">
        {labels.skip}
      </a>
      <SiteTopBar
        activeNav={activeNav}
        backHref={backHref}
        backLabel="返回"
        rightSlot={
          <>
            <span className="hidden items-center gap-1.5 rounded-full border border-sandstone bg-surface/80 px-3 py-1 text-xs font-medium text-ink-muted sm:inline-flex">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-primary" />
              {kicker}
            </span>
            {rightAction}
          </>
        }
      />
      <main
        id="place-main"
        tabIndex={-1}
        className="apple-enter mx-auto w-full max-w-6xl px-5 py-10 sm:px-8 lg:px-10 lg:py-12"
      >
        <h1 className="font-sans text-[clamp(2rem,3.6vw,2.75rem)] font-semibold leading-tight tracking-[-0.025em] text-ink">
          {title}
        </h1>
        {children}
      </main>
    </>
  );
}
