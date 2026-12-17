"use client";

import { useCallback, useEffect, useLayoutEffect, useRef } from "react";

export interface LiquidPaginationProps {
  totalPages: number;
  currentPage: number;
  onChange: (page: number) => void;
  className?: string;
  ariaLabel?: string;
}

function getPages(curr: number, total: number): (number | "...")[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  if (curr <= 3) return [1, 2, 3, 4, "...", total];
  if (curr >= total - 2) return [1, "...", total - 3, total - 2, total - 1, total];
  return [1, "...", curr - 1, curr, curr + 1, "...", total];
}

function syncPill(
  container: HTMLElement | null,
  pillEl: HTMLSpanElement | null,
  instant = false,
) {
  if (!container || !pillEl) return;
  const activeBtn = container.querySelector<HTMLButtonElement>(
    ".liquid-pagination__btn.is-active",
  );
  if (!activeBtn) return;
  if (instant) pillEl.style.transition = "none";
  pillEl.style.width = `${activeBtn.offsetWidth}px`;
  pillEl.style.transform = `translateX(${activeBtn.offsetLeft}px)`;
  if (instant) {
    pillEl.getBoundingClientRect();
    pillEl.style.transition = "";
  }
}

/** Apple-style liquid glass capsule pagination with persistent sliding pill. */
export function LiquidPagination({
  totalPages,
  currentPage,
  onChange,
  className = "",
  ariaLabel = "分页导航",
}: LiquidPaginationProps) {
  const navRef = useRef<HTMLElement>(null);
  const pillRef = useRef<HTMLSpanElement>(null);
  const hasMountedRef = useRef(false);

  const safeTotal = Math.max(1, Math.floor(totalPages));
  const safeCurrent = Math.min(Math.max(1, Math.floor(currentPage)), safeTotal);
  const items = getPages(safeCurrent, safeTotal);

  const alignPill = useCallback((instant: boolean) => {
    syncPill(navRef.current, pillRef.current, instant);
  }, []);

  useLayoutEffect(() => {
    alignPill(!hasMountedRef.current);
    hasMountedRef.current = true;
  }, [safeCurrent, safeTotal, alignPill]);

  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return;

    const handleResize = () => alignPill(true);
    window.addEventListener("resize", handleResize);

    const observer =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => alignPill(true))
        : null;
    observer?.observe(nav);

    return () => {
      window.removeEventListener("resize", handleResize);
      observer?.disconnect();
    };
  }, [alignPill]);

  return (
    <nav
      ref={navRef}
      aria-label={ariaLabel}
      className={`liquid-pagination ${className}`.trim()}
    >
      <span ref={pillRef} aria-hidden="true" className="liquid-pagination__pill" />

      <button
        type="button"
        className="liquid-pagination__btn"
        aria-label="上一页"
        disabled={safeCurrent <= 1}
        onClick={() => onChange(safeCurrent - 1)}
      >
        <svg
          aria-hidden="true"
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="m15 18-6-6 6-6" />
        </svg>
      </button>

      {items.map((item, index) =>
        item === "..." ? (
          <span
            key={`ellipsis-${index}`}
            aria-hidden="true"
            className="liquid-pagination__ellipsis"
          >
            ···
          </span>
        ) : (
          <button
            key={item}
            type="button"
            aria-label={`第 ${item} 页`}
            aria-current={item === safeCurrent ? "page" : undefined}
            className={`liquid-pagination__btn ${
              item === safeCurrent ? "is-active" : ""
            }`.trim()}
            onClick={() => {
              if (item !== safeCurrent) onChange(item);
            }}
          >
            {item}
          </button>
        ),
      )}

      <button
        type="button"
        className="liquid-pagination__btn"
        aria-label="下一页"
        disabled={safeCurrent >= safeTotal}
        onClick={() => onChange(safeCurrent + 1)}
      >
        <svg
          aria-hidden="true"
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="m9 18 6-6-6-6" />
        </svg>
      </button>
    </nav>
  );
}
