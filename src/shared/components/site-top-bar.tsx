"use client";

import Link from "next/link";
import { motion, useScroll, useTransform } from "motion/react";
import type { ReactNode } from "react";
import { labels } from "../content/ui";
import { OpticalBackLink } from "./optical-back-link";
import { SereinBrandMark } from "./serein-brand-mark";

export type TopNavSection =
  | "home"
  | "daily"
  | "trends"
  | "community"
  | "skin"
  | "badges";

const TOP_NAV_ITEMS: {
  key: Exclude<TopNavSection, "home">;
  href: string;
  label: string;
}[] = [
  { key: "daily", href: "/checkin", label: "日常生活" },
  { key: "trends", href: "/trends", label: "同步趋势" },
  { key: "community", href: "/community", label: "社区分享" },
  { key: "skin", href: "/skin", label: "皮肤管理" },
  { key: "badges", href: "/badges", label: "徽章" },
];

const navLinkClass =
  "font-serein-ui relative inline-flex min-h-10 shrink-0 items-center whitespace-nowrap rounded-full px-3 text-sm transition-colors duration-200 ease-[cubic-bezier(0.32,0.72,0,1)]";

export function SiteTopBar({
  activeNav,
  backHref,
  backLabel = "返回",
  onBackClick,
  rightSlot,
}: {
  activeNav?: TopNavSection;
  /** Parent route (one level up). When provided, renders the Optical Glass "返回" button. */
  backHref?: string;
  backLabel?: string;
  onBackClick?: () => void;
  rightSlot?: ReactNode;
}) {
  const { scrollY } = useScroll();
  const hairlineOpacity = useTransform(scrollY, [0, 48], [0.25, 1]);
  const backdropOpacity = useTransform(scrollY, [0, 48], [0.68, 0.92]);

  return (
    <header
      id="top"
      className="sticky top-0 z-[60] backdrop-blur-2xl backdrop-saturate-150"
    >
      <motion.div
        aria-hidden="true"
        style={{ opacity: backdropOpacity }}
        className="pointer-events-none absolute inset-0 bg-canvas-cream shadow-[inset_0_-1px_0_rgba(255,255,255,0.55)]"
      />
      <motion.div
        aria-hidden="true"
        style={{ opacity: hairlineOpacity }}
        className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-sandstone"
      />

      <div className="relative z-10 mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-5 gap-y-2 px-5 py-2.5 lg:h-[4.5rem] lg:flex-nowrap lg:px-10">
        <div className="flex shrink-0 items-center gap-3">
          {backHref ? (
            <OpticalBackLink
              href={backHref}
              label={backLabel}
              onClick={onBackClick}
            />
          ) : null}
          <Link
            href="/"
            className="inline-flex min-h-10 shrink-0 items-center transition-opacity hover:opacity-80"
          >
            <SereinBrandMark compact={Boolean(backHref)} />
          </Link>
        </div>

        <nav
          aria-label={labels.nav}
          className="order-last flex w-full flex-wrap items-center gap-x-1 gap-y-1 lg:order-none lg:w-auto lg:flex-nowrap lg:gap-x-1.5"
        >
          <Link
            href="/#about"
            className={`${navLinkClass} text-mid-stone hover:bg-black/[0.04] hover:text-ink-black`}
          >
            认识 Serein
          </Link>
          {TOP_NAV_ITEMS.map((item) => {
            const isActive = activeNav === item.key;
            return (
              <Link
                key={item.key}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={
                  isActive
                    ? `${navLinkClass} font-semibold text-ink-black`
                    : `${navLinkClass} text-mid-stone hover:bg-black/[0.04] hover:text-ink-black`
                }
              >
                {isActive ? (
                  <motion.span
                    layoutId="site-top-bar-pill"
                    transition={{ type: "spring", stiffness: 420, damping: 32, mass: 0.7 }}
                    className="pointer-events-none absolute inset-0 rounded-full bg-surface ring-1 ring-sandstone shadow-[0_1px_3px_rgba(27,36,50,0.06)]"
                  />
                ) : null}
                <span className="relative z-10">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-2.5">
          {rightSlot}
        </div>
      </div>
    </header>
  );
}
