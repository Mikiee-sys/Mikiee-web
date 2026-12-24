"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import type { CommunityPostMedia } from "../lib/community";

export function StoryMediaGrid({
  media,
  compact = false,
}: {
  media: CommunityPostMedia[];
  compact?: boolean;
}) {
  const [revealedIds, setRevealedIds] = useState<string[]>([]);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const validMedia = media.filter((item) => Boolean(item.previewUrl));
  if (validMedia.length === 0) return null;

  const toggleReveal = (id: string) => {
    setRevealedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const count = validMedia.length;
  const gridClass =
    count === 1
      ? "mt-3.5 grid gap-2"
      : count === 2
        ? "mt-3.5 grid grid-cols-2 gap-2"
        : "mt-3.5 grid grid-cols-2 gap-2 sm:grid-cols-3";

  const heightClass =
    count === 1
      ? compact
        ? "max-h-[380px] w-full object-cover"
        : "max-h-[520px] w-full object-cover"
      : "aspect-[4/3] w-full object-cover";

  return (
    <>
      <div className={gridClass} onClick={(e) => e.stopPropagation()}>
        {validMedia.map((item, idx) => {
          const blurred = item.blurredByDefault && !revealedIds.includes(item.id);
          return (
            <figure
              key={item.id}
              className="group relative m-0 overflow-hidden rounded-2xl border border-line bg-cream"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.previewUrl}
                alt={item.alt}
                onClick={() => {
                  if (!blurred) setLightboxIdx(idx);
                }}
                className={`${heightClass} transition-all duration-300 ${
                  blurred
                    ? "scale-105 blur-xl"
                    : "cursor-zoom-in scale-100 blur-0 group-hover:scale-[1.015]"
                }`}
              />
              {item.blurredByDefault ? (
                <button
                  type="button"
                  aria-pressed={!blurred}
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleReveal(item.id);
                  }}
                  className={
                    blurred
                      ? "absolute inset-0 flex cursor-pointer items-center justify-center bg-ink/15 px-4 text-center text-sm font-medium text-surface backdrop-blur-xs transition-colors hover:bg-ink/25"
                      : "absolute right-2.5 bottom-2.5 inline-flex min-h-8 cursor-pointer items-center rounded-full border border-line bg-surface/90 px-3 text-xs font-medium text-ink shadow-soft backdrop-blur-md hover:bg-surface"
                  }
                >
                  {blurred ? "默认毛玻璃保护 · 轻点查看" : "收起保护"}
                </button>
              ) : null}
            </figure>
          );
        })}
      </div>

      {typeof document !== "undefined"
        ? createPortal(
            <AnimatePresence>
              {lightboxIdx !== null && validMedia[lightboxIdx] ? (
                <MediaLightbox
                  media={validMedia}
                  index={lightboxIdx}
                  onChangeIndex={setLightboxIdx}
                  onClose={() => setLightboxIdx(null)}
                />
              ) : null}
            </AnimatePresence>,
            document.body,
          )
        : null}
    </>
  );
}

function MediaLightbox({
  media,
  index,
  onChangeIndex,
  onClose,
}: {
  media: CommunityPostMedia[];
  index: number;
  onChangeIndex: (next: number) => void;
  onClose: () => void;
}) {
  const current = media[index];

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft" && media.length > 1) {
        onChangeIndex((index - 1 + media.length) % media.length);
      }
      if (e.key === "ArrowRight" && media.length > 1) {
        onChangeIndex((index + 1) % media.length);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [index, media.length, onChangeIndex, onClose]);

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label="图片放大预览"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-[120] flex items-center justify-center bg-ink/80 p-5 backdrop-blur-2xl sm:p-10"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="关闭大图预览"
        className="absolute top-5 right-5 inline-flex size-10 cursor-pointer items-center justify-center rounded-full bg-surface/90 text-base font-medium text-ink shadow-soft backdrop-blur-md transition-transform active:scale-95"
      >
        ×
      </button>

      {media.length > 1 ? (
        <button
          type="button"
          onClick={() => onChangeIndex((index - 1 + media.length) % media.length)}
          aria-label="上一张"
          className="absolute left-4 inline-flex size-10 cursor-pointer items-center justify-center rounded-full bg-surface/85 text-lg text-ink shadow-soft backdrop-blur-md transition-transform hover:bg-surface active:scale-95 sm:left-6"
        >
          ‹
        </button>
      ) : null}

      <motion.figure
        key={current.id}
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.96 }}
        transition={{ type: "spring", stiffness: 380, damping: 32 }}
        className="m-0 flex max-h-[85vh] max-w-4xl flex-col items-center gap-3"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={current.previewUrl}
          alt={current.alt}
          className="max-h-[78vh] w-auto rounded-2xl object-contain shadow-[0_20px_60px_rgba(0,0,0,0.4)]"
        />
        {current.alt ? (
          <figcaption className="text-center text-xs text-surface/80">
            {current.alt}
          </figcaption>
        ) : null}
      </motion.figure>

      {media.length > 1 ? (
        <button
          type="button"
          onClick={() => onChangeIndex((index + 1) % media.length)}
          aria-label="下一张"
          className="absolute right-4 inline-flex size-10 cursor-pointer items-center justify-center rounded-full bg-surface/85 text-lg text-ink shadow-soft backdrop-blur-md transition-transform hover:bg-surface active:scale-95 sm:right-6"
        >
          ›
        </button>
      ) : null}
    </motion.div>
  );
}
