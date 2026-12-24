"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { trackOpticalGlare } from "../content/ui";

export function OpticalBackLink({
  href,
  label,
  onClick,
}: {
  href: string;
  label: string;
  onClick?: () => void;
}) {
  const router = useRouter();

  function handleClick(e: React.MouseEvent<HTMLAnchorElement>) {
    onClick?.();
    if (typeof window === "undefined") return;
    const sameOriginRef =
      document.referrer &&
      document.referrer.startsWith(window.location.origin);
    if (sameOriginRef && window.history.length > 1) {
      e.preventDefault();
      router.back();
    }
  }

  return (
    <Link
      href={href}
      onClick={handleClick}
      onPointerMove={trackOpticalGlare}
      className="optical-glass-btn group inline-flex min-h-9 items-center gap-1 px-3.5 py-1.5 text-[0.875rem] font-medium tracking-[-0.01em] text-ink"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-4 text-ink-muted transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:-translate-x-[2.5px] group-hover:text-ink group-active:-translate-x-1"
      >
        <path d="m15 18-6-6 6-6" />
      </svg>
      <span>{label}</span>
    </Link>
  );
}
