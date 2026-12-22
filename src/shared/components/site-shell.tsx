import Link from "next/link";
import type { ReactNode } from "react";
import { slogan } from "../content/original";
import { labels } from "../content/ui";
import { PrivacyBoundaryButton } from "./privacy-boundary-button";

export type NavSection = "home" | "skin" | "daily" | "community";

const NAV_ITEMS: { key: Exclude<NavSection, "home">; href: string; label: string }[] = [
  { key: "skin", href: "/skin", label: "皮肤管理" },
  { key: "daily", href: "/checkin", label: "日常生活" },
  { key: "community", href: "/community", label: "社区分享" },
];

const linkBaseClass =
  "inline-flex min-h-11 items-center px-2 text-sm transition-colors";

export function SiteHeader({
  activeNav,
  rightLink,
  cta,
}: {
  activeNav?: NavSection;
  rightLink?: ReactNode;
  cta?: ReactNode;
}) {
  return (
    <header
      id="top"
      className="sticky top-0 z-30 border-b border-line bg-canvas/85 shadow-soft backdrop-blur-xl"
    >
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-6 py-3 lg:h-20 lg:px-12">
        <Link href="/" className="inline-flex min-h-11 items-center gap-2">
          <span aria-hidden="true" className="size-2.5 rounded-full bg-primary" />
          <span aria-hidden="true" className="size-2.5 rounded-full bg-accent" />
          <span className="ml-1 font-serif text-2xl font-bold tracking-tight text-ink">
            Mikee
          </span>
        </Link>

        <nav
          aria-label={labels.nav}
          className="order-last flex w-full flex-wrap items-center gap-x-4 md:order-none md:w-auto md:gap-6"
        >
          <Link href="/#values" className={`${linkBaseClass} text-muted hover:text-ink`}>
            {labels.values}
          </Link>
          <Link href="/#philosophy" className={`${linkBaseClass} text-muted hover:text-ink`}>
            {labels.philosophy}
          </Link>
          {NAV_ITEMS.map((item) => {
            const isActive = activeNav === item.key;
            return (
              <Link
                key={item.key}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={
                  isActive
                    ? `${linkBaseClass} relative font-bold text-primary after:absolute after:bottom-1.5 after:left-1/2 after:h-0.5 after:w-4 after:-translate-x-1/2 after:rounded-full after:bg-primary`
                    : `${linkBaseClass} text-muted hover:text-ink`
                }
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-3">
          {rightLink}
          {cta}
        </div>
      </div>
    </header>
  );
}

export function SiteFooter({ rightAction }: { rightAction?: ReactNode }) {
  return (
    <footer className="mt-16 border-t border-line bg-canvas/70">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-6 py-10 sm:flex-row sm:items-center lg:px-12">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-6">
          <span className="inline-flex items-center gap-2 font-serif text-lg font-bold text-ink">
            <span aria-hidden="true" className="size-2 rounded-full bg-primary" />
            <span aria-hidden="true" className="size-2 rounded-full bg-accent" />
            Mikee
          </span>
          <p className="font-serif text-sm text-muted">{slogan}</p>
        </div>
        <div className="flex flex-wrap items-center gap-5">
          <PrivacyBoundaryButton />
          {rightAction ?? (
            <a href="#top" className="inline-flex min-h-11 items-center text-sm text-muted hover:text-primary">
              {labels.top} ↑
            </a>
          )}
        </div>
      </div>
    </footer>
  );
}
