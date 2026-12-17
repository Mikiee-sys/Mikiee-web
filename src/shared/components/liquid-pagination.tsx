"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
} from "react";

export type PageToken = number | "...";

/** 智能折叠算法：总页数大于 7 时自动折叠为 1 ... curr-1 curr curr+1 ... total */
export function getLiquidPages(curr: number, total: number): PageToken[] {
  if (total <= 0) return [];
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  if (curr <= 3) return [1, 2, 3, 4, "...", total];
  if (curr >= total - 2) return [1, "...", total - 3, total - 2, total - 1, total];
  return [1, "...", curr - 1, curr, curr + 1, "...", total];
}

function useLiquidPillSync(activeKey: string | number | null) {
  const trackRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLSpanElement>(null);
  const hadActiveRef = useRef(false);

  const syncPill = useCallback((instant: boolean) => {
    const track = trackRef.current;
    const pill = pillRef.current;
    if (!track || !pill) return;

    const activeBtn = track.querySelector<HTMLButtonElement>(
      ".liquid-pagination__btn.is-active",
    );

    if (!activeBtn) {
      pill.style.opacity = "0";
      hadActiveRef.current = false;
      return;
    }

    const shouldSnap = instant || !hadActiveRef.current;
    if (shouldSnap) pill.style.transition = "none";
    pill.style.width = `${activeBtn.offsetWidth}px`;
    pill.style.transform = `translateX(${activeBtn.offsetLeft}px)`;
    pill.style.opacity = "1";
    if (shouldSnap) {
      pill.getBoundingClientRect();
      pill.style.transition = "";
    }
    hadActiveRef.current = true;
  }, []);

  useLayoutEffect(() => {
    syncPill(false);
  }, [activeKey, syncPill]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const handleResize = () => syncPill(true);
    window.addEventListener("resize", handleResize);
    const observer =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => syncPill(true))
        : null;
    observer?.observe(track);
    return () => {
      window.removeEventListener("resize", handleResize);
      observer?.disconnect();
    };
  }, [syncPill]);

  return { trackRef, pillRef };
}

export interface LiquidPaginationProps {
  totalPages: number;
  currentPage: number;
  onChange: (page: number) => void;
  className?: string;
  ariaLabel?: string;
}

/** 苹果风格液态胶囊翻页控件（常驻 DOM 悬浮胶囊 + 弹簧滑移 + tabular-nums） */
export function LiquidPagination({
  totalPages,
  currentPage,
  onChange,
  className = "",
  ariaLabel = "分页导航",
}: LiquidPaginationProps) {
  const safeTotal = Math.max(1, Math.floor(totalPages));
  const safeCurrent = Math.min(safeTotal, Math.max(1, Math.floor(currentPage)));
  const pages = useMemo(
    () => getLiquidPages(safeCurrent, safeTotal),
    [safeCurrent, safeTotal],
  );
  const { trackRef, pillRef } = useLiquidPillSync(`${safeCurrent}/${safeTotal}`);

  return (
    <nav aria-label={ariaLabel} className={`inline-flex ${className}`.trim()}>
      <div ref={trackRef} className="liquid-pagination">
        <span
          ref={pillRef}
          aria-hidden="true"
          className="liquid-pagination__pill"
          style={{ opacity: 0 }}
        />

        <button
          type="button"
          className="liquid-pagination__btn"
          disabled={safeCurrent <= 1}
          aria-label="上一页"
          onClick={() => onChange(Math.max(1, safeCurrent - 1))}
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

        {pages.map((token, idx) =>
          token === "..." ? (
            <span
              key={`ellipsis-${idx}`}
              aria-hidden="true"
              className="liquid-pagination__ellipsis"
            >
              ···
            </span>
          ) : (
            <button
              key={token}
              type="button"
              aria-current={token === safeCurrent ? "page" : undefined}
              className={`liquid-pagination__btn ${
                token === safeCurrent ? "is-active" : ""
              }`.trim()}
              onClick={() => onChange(token)}
            >
              {token}
            </button>
          ),
        )}

        <button
          type="button"
          className="liquid-pagination__btn"
          disabled={safeCurrent >= safeTotal}
          aria-label="下一页"
          onClick={() => onChange(Math.min(safeTotal, safeCurrent + 1))}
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
      </div>
    </nav>
  );
}

export interface LiquidSegmentOption {
  id: string;
  label: string;
  ariaLabel?: string;
  title?: string;
}

/** 同款液态玻璃胶囊滑移轨道：用于分段选项（支持未选/留空态平滑显隐胶囊） */
export function LiquidSegmentedTrack({
  options,
  activeId,
  onSelect,
  ariaLabelledBy,
  ariaDescribedBy,
  ariaLabel,
  className = "",
}: {
  options: LiquidSegmentOption[];
  activeId: string | null;
  onSelect: (id: string) => void;
  ariaLabelledBy?: string;
  ariaDescribedBy?: string;
  ariaLabel?: string;
  className?: string;
}) {
  const { trackRef, pillRef } = useLiquidPillSync(activeId);

  return (
    <div
      ref={trackRef}
      role="group"
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledBy}
      aria-describedby={ariaDescribedBy}
      className={`liquid-pagination max-w-full flex-wrap ${className}`.trim()}
    >
      <span
        ref={pillRef}
        aria-hidden="true"
        className="liquid-pagination__pill"
        style={{ opacity: 0 }}
      />
      {options.map((opt) => {
        const active = opt.id === activeId;
        return (
          <button
            key={opt.id}
            type="button"
            aria-pressed={active}
            aria-label={opt.ariaLabel ?? opt.label}
            title={opt.title}
            className={`liquid-pagination__btn px-3.5 ${
              active ? "is-active" : ""
            }`.trim()}
            onClick={() => onSelect(opt.id)}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
