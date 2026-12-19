"use client";

import {
  useEffect,
  useRef,
  type CSSProperties,
  type MouseEventHandler,
  type ReactNode,
} from "react";
import { attachGoop, type GoopFinishName } from "@goopui/core";

export interface GoopButtonProps {
  children: ReactNode;
  finish?: GoopFinishName;
  tone?: "ink" | "mist";
  goopColor?: string;
  dripSize?: number;
  dripLength?: number;
  gloss?: number | boolean;
  puddles?: boolean;
  href?: string;
  onClick?: MouseEventHandler<HTMLButtonElement | HTMLAnchorElement>;
  onMouseEnter?: MouseEventHandler<HTMLButtonElement | HTMLAnchorElement>;
  className?: string;
}

export function GoopButton({
  children,
  finish = "oil",
  tone = "ink",
  goopColor,
  dripSize = 10.5,
  dripLength = 40,
  gloss = 0.15,
  puddles = true,
  href,
  onClick,
  onMouseEnter,
  className = "",
}: GoopButtonProps) {
  const hostRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;

    const handle = attachGoop(el, {
      renderer: "canvas",
      finish,
      dripSize,
      dripLength,
      gloss,
      puddles,
      labelRide: true,
    });

    return () => {
      handle.destroy();
    };
  }, [finish, dripSize, dripLength, gloss, puddles]);

  const isInk = tone === "ink";

  // @goopui/core draws the gooey pill body, oil sheen, drips & puddles in a z-index:-1
  // canvas using --goop-color, so the host must have background: transparent & overflow: visible.
  const style = {
    "--goop-color":
      goopColor ?? (isInk ? "var(--ink-primary)" : "var(--chapter-04-soft)"),
  } as CSSProperties;

  const baseClass = isInk
    ? `relative isolate inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 overflow-visible rounded-full bg-transparent px-7 py-3 text-sm font-medium text-home-linen select-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-home-azure ${className}`
    : `relative isolate inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 overflow-visible rounded-full bg-transparent px-6 py-2.5 text-sm font-medium text-home-ink select-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-home-azure ${className}`;

  if (href) {
    return (
      <a
        ref={(el) => {
          hostRef.current = el;
        }}
        href={href}
        style={style}
        onClick={onClick}
        onMouseEnter={onMouseEnter}
        className={baseClass}
      >
        <span
          data-goop-label=""
          className="relative z-10 inline-flex items-center gap-2"
        >
          {children}
        </span>
      </a>
    );
  }

  return (
    <button
      ref={(el) => {
        hostRef.current = el;
      }}
      type="button"
      style={style}
      onClick={onClick}
      onMouseEnter={onMouseEnter}
      className={baseClass}
    >
      <span
        data-goop-label=""
        className="relative z-10 inline-flex items-center gap-2"
      >
        {children}
      </span>
    </button>
  );
}
