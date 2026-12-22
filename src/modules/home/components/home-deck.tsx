"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { useOpenPreview } from "@/modules/skin";
import { registerLiquidLenis } from "@/shared/components/liquid-page-transition";
import { mission, slogan } from "@/shared/content/original";
import { labels } from "@/shared/content/ui";
import type { HomeHeroScene } from "../lib/hero-scene";
import { GoopButton } from "./goop-button";
import { HeroBotanicalBackdrop } from "./hero-botanical-backdrop";
import { SereinLogo } from "./serein-logo";

const HomeHeroCanvas = dynamic(
  () => import("./home-hero-canvas").then((m) => m.HomeHeroCanvas),
  { ssr: false },
);

function CrystalDrop({
  size,
  className,
}: {
  size: number;
  className: string;
}) {
  return (
    <span
      aria-hidden="true"
      style={{ width: size, height: size }}
      className={`pointer-events-none absolute rounded-full border border-home-azure/50 bg-[radial-gradient(circle_at_30%_28%,rgba(255,254,250,0.96)_0%,rgba(235,244,250,0.28)_34%,rgba(143,167,190,0.2)_78%,rgba(27,36,50,0.24)_100%)] shadow-[inset_-3px_-3px_6px_rgba(255,253,248,0.85),0_6px_14px_rgba(143,167,190,0.28)] ${className}`}
    />
  );
}

const CHAPTER_RAIL_ITEMS = [
  { num: "01", label: "序章", dotClass: "bg-home-azure" },
  { num: "02", label: "认识", dotClass: "bg-chapter-02-accent" },
  { num: "03", label: "日常", dotClass: "bg-chapter-03-accent" },
  { num: "04", label: "趋势", dotClass: "bg-chapter-04-accent" },
  { num: "05", label: "社区", dotClass: "bg-chapter-05-accent" },
  { num: "06", label: "皮肤", dotClass: "bg-chapter-06-accent" },
] as const;

function EditorialMarginRails({
  label,
  dotClass,
  lineClass,
}: {
  label: string;
  dotClass: string;
  lineClass: string;
}) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute top-1/2 left-6 z-10 hidden -translate-y-1/2 flex-col items-center gap-4 select-none xl:flex"
    >
      <span className={`size-1.5 rounded-full ${dotClass}`} />
      <span className={`h-14 w-px ${lineClass}`} />
      <span
        className="font-bodoni text-[10px] tracking-[0.26em] text-home-muted/70 uppercase"
        style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }}
      >
        {label}
      </span>
      <span className={`h-14 w-px ${lineClass}`} />
    </div>
  );
}

type FeatureChapterThemeKey = "ch03" | "ch04" | "ch05" | "ch06";

interface FeatureChapterTheme {
  panelBg: string;
  panelTopBorder: string;
  streamStroke: string;
  dotClass: string;
  lineClass: string;
  eyebrowClass: string;
  tagClass: string;
  primaryGoopColor: string;
  nextPillClass: string;
  edgePetalPos: string;
}

const FEATURE_CHAPTER_THEMES: Record<
  FeatureChapterThemeKey,
  FeatureChapterTheme
> = {
  ch03: {
    panelBg: "bg-chapter-03",
    panelTopBorder: "border-t-[1.5px] border-chapter-03-accent/70",
    streamStroke: "var(--chapter-03-accent)",
    dotClass: "bg-chapter-03-accent",
    lineClass: "bg-chapter-03-accent/38",
    eyebrowClass: "text-chapter-03-accent",
    tagClass:
      "border border-chapter-03-accent/30 bg-chapter-03-soft/80 text-home-ink",
    primaryGoopColor: "var(--ink-primary)",
    nextPillClass:
      "border-chapter-03-accent/35 bg-white/65 text-home-ink hover:border-chapter-03-accent hover:bg-white/92",
    edgePetalPos: "-top-8 -right-10 rotate-[24deg]",
  },
  ch04: {
    panelBg: "bg-chapter-04",
    panelTopBorder: "border-t-[1.5px] border-chapter-04-accent/70",
    streamStroke: "var(--chapter-04-accent)",
    dotClass: "bg-chapter-04-accent",
    lineClass: "bg-chapter-04-accent/38",
    eyebrowClass: "text-chapter-04-accent",
    tagClass:
      "border border-chapter-04-accent/30 bg-chapter-04-soft/80 text-home-ink",
    primaryGoopColor: "var(--ink-primary)",
    nextPillClass:
      "border-chapter-04-accent/35 bg-white/65 text-home-ink hover:border-chapter-04-accent hover:bg-white/92",
    edgePetalPos: "-bottom-10 -left-10 -rotate-[18deg]",
  },
  ch05: {
    panelBg: "bg-chapter-05",
    panelTopBorder: "border-t-[1.5px] border-chapter-05-accent/70",
    streamStroke: "var(--chapter-05-accent)",
    dotClass: "bg-chapter-05-accent",
    lineClass: "bg-chapter-05-accent/38",
    eyebrowClass: "text-chapter-05-accent",
    tagClass:
      "border border-chapter-05-accent/30 bg-chapter-05-soft/80 text-home-ink",
    primaryGoopColor: "var(--ink-primary)",
    nextPillClass:
      "border-chapter-05-accent/35 bg-white/65 text-home-ink hover:border-chapter-05-accent hover:bg-white/92",
    edgePetalPos: "-top-10 -right-8 rotate-[38deg]",
  },
  ch06: {
    panelBg: "bg-chapter-06",
    panelTopBorder: "border-t-[1.5px] border-chapter-06-accent/70",
    streamStroke: "var(--chapter-06-accent)",
    dotClass: "bg-chapter-06-accent",
    lineClass: "bg-chapter-06-accent/38",
    eyebrowClass: "text-chapter-06-accent",
    tagClass:
      "border border-chapter-06-accent/32 bg-chapter-06-soft/85 text-home-ink",
    primaryGoopColor: "var(--chapter-06-accent)",
    nextPillClass:
      "border-chapter-06-accent/35 bg-white/65 text-home-ink hover:border-chapter-06-accent hover:bg-white/92",
    edgePetalPos: "-top-8 -left-10 -rotate-[22deg]",
  },
};

interface FeaturePanelSpec {
  id: string;
  panelIndex: number;
  zClass: string;
  chapterNum: string;
  english: string;
  title: string;
  poeticLead: string;
  description: string;
  tags: readonly string[];
  themeKey: FeatureChapterThemeKey;
  align: "visual-left" | "visual-right";
  href: string;
  actionLabel: string;
  nextLabel: string;
  secondaryLink?: { href: string; label: string };
  showProfileWizard?: boolean;
  visual: ReactNode;
}

const PROMISES = [
  {
    num: "01",
    title: "按自己的节奏轻记录，不打卡、不评判",
    detail:
      "没有断签红点、没有打卡焦虑。你可以随时记录今天的皮肤与生活，未填的空白永远不会被当成 0。",
  },
  {
    num: "02",
    title: "日常与皮肤并排对照，科学克制不做诊断",
    detail:
      "把睡眠、运动、情绪与素肌状态放在同一条时间线上，只客观陈述同步变化，不夸大因果、不替代专业医疗。",
  },
  {
    num: "03",
    title: "记录仅留在本机浏览器，隐私边界完全归你",
    detail:
      "无需注册、不上传云端。个人皮肤与日常记录保存在本机浏览器中，可随时导出备份或自行清除。",
  },
] as const;

const FEATURE_PANELS: FeaturePanelSpec[] = [
  {
    id: "explore",
    panelIndex: 2,
    zClass: "z-[30]",
    chapterNum: "03",
    english: "DAILY",
    title: "日常生活",
    poeticLead: "记下今天的风与作息。",
    description:
      "轻记睡眠、运动与情绪感受，不打卡、不催促，只为留住生活的真实纹理。",
    tags: ["睡眠节律", "轻度运动", "情绪感受"],
    themeKey: "ch03",
    align: "visual-left",
    href: "/checkin",
    actionLabel: "记录今日日常",
    nextLabel: "滑动进入 · 同步趋势",
    visual: (
      <div className="relative flex h-60 w-full items-center justify-center sm:h-80">
        <svg
          aria-hidden="true"
          viewBox="0 0 320 260"
          className="pointer-events-none absolute inset-0 h-full w-full"
        >
          <ellipse
            cx="160"
            cy="142"
            rx="116"
            ry="66"
            fill="none"
            stroke="var(--mist-blue)"
            strokeOpacity="0.28"
            strokeWidth="0.9"
          />
          <ellipse
            cx="160"
            cy="142"
            rx="80"
            ry="44"
            fill="none"
            stroke="var(--mist-blue)"
            strokeOpacity="0.38"
            strokeWidth="0.9"
          />
          <ellipse
            cx="160"
            cy="142"
            rx="44"
            ry="24"
            fill="none"
            stroke="var(--mist-blue)"
            strokeOpacity="0.24"
            strokeWidth="0.9"
          />
        </svg>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute h-36 w-52 translate-x-5 translate-y-8 rounded-full bg-home-azure/20 blur-2xl"
        />
        <Image
          src="/textures/home/orchid-petal-main.webp"
          alt=""
          aria-hidden="true"
          width={240}
          height={224}
          className="pointer-events-none relative z-10 w-44 -translate-x-5 -translate-y-3 -rotate-12 select-none drop-shadow-[10px_14px_18px_rgba(143,167,190,0.3)] transition-transform duration-700 group-hover:-translate-y-5 group-hover:-rotate-6 sm:w-52"
        />
        <Image
          src="/textures/home/orchid-petal-side.webp"
          alt=""
          aria-hidden="true"
          width={110}
          height={240}
          className="pointer-events-none absolute right-10 bottom-5 z-20 w-16 rotate-[24deg] select-none drop-shadow-[8px_12px_14px_rgba(143,167,190,0.28)] transition-transform duration-700 group-hover:translate-x-1 group-hover:-translate-y-2 sm:right-14 sm:w-20"
        />
        <CrystalDrop size={22} className="top-10 right-16 z-20" />
        <CrystalDrop size={14} className="bottom-12 left-14 z-20" />
        <CrystalDrop size={10} className="top-24 left-24 z-20" />
      </div>
    ),
  },
  {
    id: "card-trends",
    panelIndex: 3,
    zClass: "z-[40]",
    chapterNum: "04",
    english: "TRENDS",
    title: "同步趋势",
    poeticLead: "让时间替你看见规律。",
    description:
      "把生活波动与皮肤状态并排对照，只陈述观察到的同步变化，不做焦虑诊断。",
    tags: ["同步对照", "缺失不等于零", "克制表达"],
    themeKey: "ch04",
    align: "visual-right",
    href: "/trends",
    actionLabel: "查看同步趋势",
    nextLabel: "滑动进入 · 社区分享",
    visual: (
      <div className="relative flex h-60 w-full items-center justify-center sm:h-80">
        <svg
          aria-hidden="true"
          viewBox="0 0 360 260"
          className="pointer-events-none absolute inset-0 h-full w-full"
        >
          <path
            d="M 24 198 C 96 196, 128 112, 198 116 C 258 120, 286 72, 336 62"
            fill="none"
            stroke="var(--mist-blue)"
            strokeOpacity="0.55"
            strokeWidth="1.1"
          />
          <path
            d="M 24 218 C 110 202, 146 146, 214 148 C 270 150, 300 104, 338 92"
            fill="none"
            stroke="var(--sage)"
            strokeOpacity="0.65"
            strokeWidth="1"
            strokeDasharray="4 6"
          />
        </svg>
        <Image
          src="/textures/home/orchid-petal-small.webp"
          alt=""
          aria-hidden="true"
          width={120}
          height={136}
          className="pointer-events-none absolute bottom-8 left-8 z-10 w-20 -rotate-[22deg] select-none drop-shadow-[6px_10px_12px_rgba(143,167,190,0.28)] transition-transform duration-700 group-hover:-translate-y-1.5 sm:left-12 sm:w-24"
        />
        <Image
          src="/textures/home/orchid-petal-side.webp"
          alt=""
          aria-hidden="true"
          width={110}
          height={240}
          className="pointer-events-none relative z-20 w-16 -translate-y-1 rotate-[18deg] select-none drop-shadow-[8px_12px_16px_rgba(143,167,190,0.3)] transition-transform duration-700 group-hover:-translate-y-3 sm:w-20"
        />
        <Image
          src="/textures/home/orchid-petal-main.webp"
          alt=""
          aria-hidden="true"
          width={220}
          height={204}
          className="pointer-events-none absolute top-4 right-6 z-10 w-32 rotate-[12deg] select-none drop-shadow-[10px_14px_18px_rgba(143,167,190,0.28)] transition-transform duration-700 group-hover:-translate-y-2 group-hover:rotate-[16deg] sm:right-10 sm:w-40"
        />
        <CrystalDrop size={18} className="top-14 left-28 z-20" />
        <CrystalDrop size={13} className="right-24 bottom-14 z-20" />
        <CrystalDrop size={9} className="top-24 right-12 z-20" />
      </div>
    ),
  },
  {
    id: "card-community",
    panelIndex: 4,
    zClass: "z-[50]",
    chapterNum: "05",
    english: "COMMUNITY",
    title: "社区分享",
    poeticLead: "你不必独自面对皮肤困扰。",
    description:
      "没有滤镜与容貌比较，在这里听见真实经历，收获同行者的轻声回应。",
    tags: ["无滤镜真实", "心理舒适开关", "匿名陪伴"],
    themeKey: "ch05",
    align: "visual-left",
    href: "/community",
    actionLabel: "进入温和社区",
    nextLabel: "滑动进入 · 皮肤管理",
    visual: (
      <div className="relative flex h-60 w-full items-center justify-center sm:h-80">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute size-52 rounded-full bg-home-sage/22 blur-2xl"
        />
        <Image
          src="/textures/home/orchid-petal-main.webp"
          alt=""
          aria-hidden="true"
          width={210}
          height={195}
          className="pointer-events-none absolute left-10 z-10 w-36 -translate-y-2 -rotate-[26deg] select-none drop-shadow-[8px_12px_16px_rgba(143,167,190,0.28)] transition-transform duration-700 group-hover:-translate-x-1 group-hover:-rotate-[20deg] sm:left-14 sm:w-44"
        />
        <Image
          src="/textures/home/orchid-petal-small.webp"
          alt=""
          aria-hidden="true"
          width={180}
          height={202}
          className="pointer-events-none relative z-20 w-32 translate-x-7 translate-y-4 rotate-[20deg] select-none drop-shadow-[10px_14px_18px_rgba(143,167,190,0.3)] transition-transform duration-700 group-hover:translate-x-8 group-hover:translate-y-2 sm:w-36"
        />
        <Image
          src="/textures/home/orchid-petal-side.webp"
          alt=""
          aria-hidden="true"
          width={90}
          height={198}
          className="pointer-events-none absolute top-5 right-14 z-10 w-14 rotate-[42deg] select-none opacity-95 drop-shadow-[6px_10px_14px_rgba(143,167,190,0.26)] transition-transform duration-700 group-hover:-translate-y-1.5 sm:w-16"
        />
        <CrystalDrop size={20} className="bottom-10 left-16 z-30" />
        <CrystalDrop size={14} className="top-12 left-24 z-30" />
        <CrystalDrop size={11} className="right-14 bottom-14 z-30" />
      </div>
    ),
  },
  {
    id: "card-skin",
    panelIndex: 5,
    zClass: "z-[60]",
    chapterNum: "06",
    english: "SKIN",
    title: "皮肤管理",
    poeticLead: "从一份温柔的皮肤档案开始。",
    description:
      "梳理属于你的皮肤历史，按自己的节奏记录变化，未填不等于零。",
    tags: ["个体化档案", "五区温和记录", "仅存本次访问"],
    themeKey: "ch06",
    align: "visual-right",
    href: "/skin",
    actionLabel: "进入皮肤观察",
    nextLabel: "回到首屏",
    secondaryLink: { href: "/daily-log", label: "今日皮肤记录" },
    showProfileWizard: true,
    visual: (
      <div className="relative flex h-64 w-full items-center justify-center sm:h-84">
        <div
          aria-hidden="true"
          className="pointer-events-none relative size-48 rounded-full bg-gradient-to-br from-chapter-06-accent/38 via-chapter-06-accent/22 to-chapter-06-accent/8 shadow-[inset_0_1px_16px_rgba(255,253,248,0.68),0_16px_36px_rgba(200,152,120,0.2)] ring-1 ring-chapter-06-accent/35 sm:size-60"
        />
        <Image
          src="/textures/home/orchid-petal-main.webp"
          alt=""
          aria-hidden="true"
          width={240}
          height={224}
          className="pointer-events-none absolute z-20 w-44 -translate-x-4 -translate-y-4 -rotate-8 select-none drop-shadow-[12px_16px_20px_rgba(200,152,120,0.24)] transition-transform duration-700 group-hover:-translate-y-6 group-hover:-rotate-3 sm:w-56"
        />
        <Image
          src="/textures/home/orchid-petal-small.webp"
          alt=""
          aria-hidden="true"
          width={140}
          height={158}
          className="pointer-events-none absolute right-10 bottom-5 z-20 w-20 rotate-[24deg] select-none drop-shadow-[8px_12px_14px_rgba(200,152,120,0.2)] transition-transform duration-700 group-hover:translate-x-1 sm:right-14 sm:w-24"
        />
        <CrystalDrop size={22} className="top-10 right-16 z-30" />
        <CrystalDrop size={13} className="bottom-12 left-16 z-30" />
      </div>
    ),
  },
];

export function HomeDeck({
  onActiveChapterChange,
}: {
  onActiveChapterChange?: (index: number) => void;
}) {
  const onActiveChapterChangeRef = useRef(onActiveChapterChange);
  useEffect(() => {
    onActiveChapterChangeRef.current = onActiveChapterChange;
  }, [onActiveChapterChange]);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const heroSceneRef = useRef<HomeHeroScene | null>(null);
  const heroBackdropRef = useRef<HTMLDivElement | null>(null);
  const heroTextWrapRef = useRef<HTMLDivElement | null>(null);
  const heroEyebrowRef = useRef<HTMLParagraphElement | null>(null);
  const heroLine1Ref = useRef<HTMLSpanElement | null>(null);
  const heroLine2Ref = useRef<HTMLSpanElement | null>(null);
  const heroSubRef = useRef<HTMLParagraphElement | null>(null);
  const heroActionsRef = useRef<HTMLDivElement | null>(null);
  const lenisRef = useRef<Lenis | null>(null);

  const panelRefs = useRef<Array<HTMLElement | null>>([]);
  const panelInnerRefs = useRef<Array<HTMLDivElement | null>>([]);
  const panelScrimRefs = useRef<Array<HTMLDivElement | null>>([]);
  const panelPreheatRefs = useRef<Array<HTMLDivElement | null>>([]);
  const bridgePetalLeftRef = useRef<HTMLImageElement | null>(null);
  const bridgePetalRightRef = useRef<HTMLImageElement | null>(null);

  const openPreview = useOpenPreview();
  const [ripplePulseId, setRipplePulseId] = useState(0);
  const [activeChapter, setActiveChapter] = useState(0);

  const scrollToPanel = useCallback((panelIndex: number) => {
    const targetY = Math.max(0, panelIndex * window.innerHeight);
    if (lenisRef.current) {
      lenisRef.current.scrollTo(targetY, { duration: 1.05 });
    } else {
      window.scrollTo({ top: targetY, behavior: "smooth" });
    }
  }, []);

  // 1. Opening Airflow-Lift GSAP Timeline (0.35s) + Lenis & 6-Panel Sticky Blur Stack
  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;

    gsap.registerPlugin(ScrollTrigger);

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let lenis: Lenis | null = null;
    let lenisRaf = 0;

    if (!prefersReduced) {
      lenis = new Lenis({
        lerp: 0.08,
        wheelMultiplier: 0.85,
        smoothWheel: true,
      });
      lenisRef.current = lenis;
      registerLiquidLenis(lenis);
      lenis.on("scroll", ScrollTrigger.update);

      const tickLenis = (time: number) => {
        lenis?.raf(time);
        lenisRaf = window.requestAnimationFrame(tickLenis);
      };
      lenisRaf = window.requestAnimationFrame(tickLenis);
    }

    const ctx = gsap.context(() => {
      // A. Hero opening radial-mist + center-outward deblur bloom timeline
      //    0 - 1.25s: keep eyebrow, headline, subtitle & buttons hidden so petals rise into mid-screen first
      if (!prefersReduced) {
        const line1El = heroLine1Ref.current;
        const line2El = heroLine2Ref.current;
        const line1Chars = line1El
          ? Array.from(line1El.querySelectorAll<HTMLElement>("[data-hero-char]"))
          : [];
        const line2Chars = line2El
          ? Array.from(line2El.querySelectorAll<HTMLElement>("[data-hero-char]"))
          : [];
        const subTargets: HTMLElement[] = [
          heroSubRef.current,
          heroActionsRef.current,
        ].filter(
          (el): el is HTMLParagraphElement | HTMLDivElement => el !== null,
        );

        const radialMask =
          "radial-gradient(circle at 50% 50%, #000 calc(var(--r) - 28%), transparent var(--r))";

        // Initial hidden states during 0 - 1.25s petal-entry breathing space
        if (heroEyebrowRef.current) {
          gsap.set(heroEyebrowRef.current, {
            opacity: 0,
            filter: "blur(6px)",
            letterSpacing: "0.34em",
          });
        }
        if (line1El) {
          gsap.set(line1El, {
            "--r": "0%",
            maskImage: radialMask,
            webkitMaskImage: radialMask,
          });
        }
        if (line2El) {
          gsap.set(line2El, {
            "--r": "0%",
            maskImage: radialMask,
            webkitMaskImage: radialMask,
          });
        }
        if (line1Chars.length > 0) {
          gsap.set(line1Chars, {
            opacity: 0,
            filter: "blur(12px)",
            scale: 0.96,
            y: 10,
          });
        }
        if (line2Chars.length > 0) {
          gsap.set(line2Chars, {
            opacity: 0,
            filter: "blur(12px)",
            scale: 0.96,
            y: 10,
          });
        }
        if (subTargets.length > 0) {
          gsap.set(subTargets, { opacity: 0, y: 14 });
        }

        const tl = gsap.timeline({
          delay: 1.25,
          onComplete: () => {
            // Clear filter & mask-image inline styles for razor-sharp text & 60fps scroll transitions
            if (heroEyebrowRef.current) {
              gsap.set(heroEyebrowRef.current, { clearProps: "filter" });
            }
            if (line1El) {
              gsap.set(line1El, {
                clearProps: "maskImage,webkitMaskImage,--r",
              });
            }
            if (line2El) {
              gsap.set(line2El, {
                clearProps: "maskImage,webkitMaskImage,--r",
              });
            }
            if (line1Chars.length > 0) {
              gsap.set(line1Chars, { clearProps: "filter,transform" });
            }
            if (line2Chars.length > 0) {
              gsap.set(line2Chars, { clearProps: "filter,transform" });
            }
          },
        });

        // 1. Eyebrow SEREIN · 静露
        if (heroEyebrowRef.current) {
          tl.to(
            heroEyebrowRef.current,
            {
              opacity: 1,
              filter: "blur(0px)",
              letterSpacing: "0.18em",
              duration: 1.2,
              ease: "power2.out",
            },
            0,
          );
        }

        // 2. Line 1: 真正的改变始于理解 (radial mist expand + center-outward char deblur)
        if (line1El) {
          tl.to(
            line1El,
            {
              "--r": "145%",
              duration: 1.4,
              ease: "power2.inOut",
            },
            0.05,
          );
        }
        if (line1Chars.length > 0) {
          tl.to(
            line1Chars,
            {
              opacity: 1,
              filter: "blur(0px)",
              scale: 1,
              y: 0,
              duration: 1.1,
              stagger: { amount: 0.55, from: "center" },
              ease: "power3.out",
            },
            0.05,
          );
        }

        // 3. +0.45s Line 2: 而不是焦虑。 (same center-outward bloom)
        if (line2El) {
          tl.to(
            line2El,
            {
              "--r": "145%",
              duration: 1.25,
              ease: "power2.inOut",
            },
            0.5,
          );
        }
        if (line2Chars.length > 0) {
          tl.to(
            line2Chars,
            {
              opacity: 1,
              filter: "blur(0px)",
              scale: 1,
              y: 0,
              duration: 1.0,
              stagger: { amount: 0.45, from: "center" },
              ease: "power3.out",
            },
            0.5,
          );
        }

        // 4. +0.30s Subtitle & dual action buttons
        if (subTargets.length > 0) {
          tl.to(
            subTargets,
            {
              opacity: 1,
              y: 0,
              duration: 0.8,
              stagger: 0.1,
              ease: "power2.out",
            },
            0.8,
          );
        }
      }

      // B. Full-screen sticky card stack:
      //    - Dynamic clip-path expansion (inset 2% round 36px -> inset 0% round 0px) with scrub: 0.7
      //    - Previous panel scales to 0.94 + blurs 7px + warm scrim fades in with scrub: 0.7
      //    - GPU compositor culling (visibility: hidden) once completely covered -> ZERO ghosting/flashing on last page!
      //    - Scroll-preheated content reveal (start: 'top 75%', end: 'top 20%', scrub: 0.6)
      const panels = panelRefs.current.filter(
        (el): el is HTMLElement => el !== null,
      );

      panels.forEach((panel, idx) => {
        const nextPanel = panels[idx + 1];
        const prevInner = panelInnerRefs.current[idx];
        const prevScrim = panelScrimRefs.current[idx];

        // 1. Dynamic expanding rounded corners & micro-inset for non-hero panels (idx >= 1)
        if (idx >= 1 && !prefersReduced) {
          gsap.fromTo(
            panel,
            { clipPath: "inset(0 2% 0 2% round 36px 36px 0 0)" },
            {
              clipPath: "inset(0 0% 0 0% round 0px 0px 0 0)",
              ease: "none",
              scrollTrigger: {
                trigger: panel,
                start: "top bottom",
                end: "top top",
                scrub: 0.7,
              },
            },
          );

          // 2. Scroll-preheated content reveal + staggered botanical visual float while card rises
          const preheatEl = panelPreheatRefs.current[idx];
          if (preheatEl) {
            gsap.fromTo(
              preheatEl,
              { y: 40, opacity: 0 },
              {
                y: 0,
                opacity: 1,
                ease: "none",
                scrollTrigger: {
                  trigger: panel,
                  start: "top 75%",
                  end: "top 20%",
                  scrub: 0.6,
                },
              },
            );
          }

          const visualEl = panel.querySelector<HTMLElement>("[data-chapter-visual]");
          if (visualEl) {
            gsap.fromTo(
              visualEl,
              { y: 54, scale: 0.94, rotate: -2.2 },
              {
                y: 0,
                scale: 1,
                rotate: 0,
                ease: "none",
                scrollTrigger: {
                  trigger: panel,
                  start: "top 82%",
                  end: "top 16%",
                  scrub: 0.78,
                },
              },
            );
          }

          const copyEl = panel.querySelector<HTMLElement>("[data-chapter-copy]");
          if (copyEl) {
            gsap.fromTo(
              copyEl,
              { y: 26 },
              {
                y: 0,
                ease: "none",
                scrollTrigger: {
                  trigger: panel,
                  start: "top 76%",
                  end: "top 22%",
                  scrub: 0.55,
                },
              },
            );
          }

          const edgePetalEl = panel.querySelector<HTMLElement>("[data-edge-petal]");
          if (edgePetalEl) {
            gsap.fromTo(
              edgePetalEl,
              { y: 42 },
              {
                y: -18,
                ease: "none",
                scrollTrigger: {
                  trigger: panel,
                  start: "top bottom",
                  end: "top top",
                  scrub: 0.85,
                },
              },
            );
          }
        }

        if (!nextPanel || !prevInner) return;

        // 3. Previous panel scale + blur + warm scrim + GPU visibility culling on complete cover
        if (!prefersReduced) {
          gsap.fromTo(
            prevInner,
            { scale: 1, filter: "blur(0px)" },
            {
              scale: 0.94,
              filter: "blur(7px)",
              ease: "none",
              scrollTrigger: {
                trigger: nextPanel,
                start: "top bottom",
                end: "top top",
                scrub: 0.7,
              },
            },
          );

          if (prevScrim) {
            gsap.fromTo(
              prevScrim,
              { opacity: 0 },
              {
                opacity: 1,
                ease: "none",
                scrollTrigger: {
                  trigger: nextPanel,
                  start: "top bottom",
                  end: "top top",
                  scrub: 0.7,
                },
              },
            );
          }
        }

        // Sync fixed header & right chapter rail as incoming panel approaches
        ScrollTrigger.create({
          trigger: nextPanel,
          start: "top 42%",
          onEnter: () => {
            setActiveChapter(idx + 1);
            onActiveChapterChangeRef.current?.(idx + 1);
          },
          onLeaveBack: () => {
            setActiveChapter(idx);
            onActiveChapterChangeRef.current?.(idx);
          },
        });

        // Strict GPU compositor culling: hide panel[idx] once nextPanel fully covers it (eliminates last-page ghosting!)
        ScrollTrigger.create({
          trigger: nextPanel,
          start: "top bottom",
          end: "top top",
          onLeave: () => {
            panel.style.visibility = "hidden";
            if (idx === 0) heroSceneRef.current?.setPaused(true);
          },
          onEnterBack: () => {
            panel.style.visibility = "visible";
            if (idx === 0) heroSceneRef.current?.setPaused(false);
          },
          onUpdate:
            idx === 0
              ? (self) => {
                  const p = self.progress;
                  // Layer 1 (1.4x): Three.js petals smoothly accelerate upward (incremental velocity only!)
                  heroSceneRef.current?.setExitProgress(p);

                  if (!prefersReduced) {
                    // Layer 2 (0.7x): Hero central title widens letter-spacing gently & drifts
                    if (heroTextWrapRef.current) {
                      gsap.set(heroTextWrapRef.current, {
                        y: -p * 42,
                        letterSpacing: `${(0.04 + p * 0.045).toFixed(3)}em`,
                      });
                    }
                    // Layer 3 (0.35x): Left 2D watercolor gently lags behind
                    if (heroBackdropRef.current) {
                      gsap.set(heroBackdropRef.current, {
                        y: -p * 18,
                      });
                    }
                  }
                }
              : undefined,
        });

        // 4. Cross-boundary foreground petals bridging 01 Hero -> 02 About Serein (z-[25], above Panel 02)
        if (idx === 0 && !prefersReduced) {
          if (bridgePetalLeftRef.current) {
            gsap.fromTo(
              bridgePetalLeftRef.current,
              { yPercent: 110, xPercent: -10, rotate: -26, opacity: 0 },
              {
                yPercent: -135,
                xPercent: 18,
                rotate: 22,
                keyframes: [
                  { opacity: 0.85, duration: 0.35 },
                  { opacity: 0.75, duration: 0.35 },
                  { opacity: 0, duration: 0.3 },
                ],
                ease: "none",
                scrollTrigger: {
                  trigger: nextPanel,
                  start: "top bottom",
                  end: "top top",
                  scrub: 0.7,
                },
              },
            );
          }
          if (bridgePetalRightRef.current) {
            gsap.fromTo(
              bridgePetalRightRef.current,
              { yPercent: 130, xPercent: 8, rotate: 24, opacity: 0 },
              {
                yPercent: -150,
                xPercent: -14,
                rotate: -28,
                keyframes: [
                  { opacity: 0.8, duration: 0.35 },
                  { opacity: 0.7, duration: 0.35 },
                  { opacity: 0, duration: 0.3 },
                ],
                ease: "none",
                scrollTrigger: {
                  trigger: nextPanel,
                  start: "top bottom",
                  end: "top top",
                  scrub: 0.7,
                },
              },
            );
          }
        }
      });
    }, root);

    // Subtle inverse mouse parallax (max ±4px) on central hero headline + depth parallax CSS vars on chapter visuals
    let parallaxRaf = 0;
    let targetMx = 0;
    let targetMy = 0;
    let normX = 0;
    let normY = 0;
    const handlePointerMove = (event: PointerEvent) => {
      if (prefersReduced) return;
      normX = (event.clientX / window.innerWidth) * 2 - 1;
      normY = (event.clientY / window.innerHeight) * 2 - 1;
      targetMx = normX * -4;
      targetMy = normY * -4;
      if (!parallaxRaf) {
        parallaxRaf = window.requestAnimationFrame(() => {
          parallaxRaf = 0;
          if (heroTextWrapRef.current) {
            gsap.to(heroTextWrapRef.current, {
              x: targetMx,
              y: targetMy,
              duration: 0.6,
              ease: "power2.out",
              overwrite: "auto",
            });
          }
          if (containerRef.current) {
            gsap.to(containerRef.current, {
              "--px": `${(normX * 14).toFixed(2)}px`,
              "--py": `${(normY * 10).toFixed(2)}px`,
              duration: 0.75,
              ease: "power2.out",
              overwrite: "auto",
            });
          }
        });
      }
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      if (parallaxRaf) window.cancelAnimationFrame(parallaxRaf);
      if (lenisRaf) window.cancelAnimationFrame(lenisRaf);
      registerLiquidLenis(null);
      lenis?.destroy();
      lenisRef.current = null;
      ctx.revert();
    };
  }, []);

  return (
    <div ref={containerRef} className="font-serein-ui relative bg-home-linen">
      {/* ==================== PANEL 01: HERO (Sticky 100svh, 5 Visual Layers) ==================== */}
      <section
        id="slide-hero"
        ref={(el) => {
          panelRefs.current[0] = el;
        }}
        aria-labelledby="hero-heading"
        className="serein-panel bg-chapter-01 z-[10]"
      >
        <div
          ref={(el) => {
            panelInnerRefs.current[0] = el;
          }}
          className="relative flex h-full w-full flex-col justify-between px-6 pt-24 pb-8 lg:px-12 md:pt-28 md:pb-10"
        >
          {/* z-0 Watercolor Wash + z-1 Botanical Fine-Line SVG & Ripples + z-2 Swatch Card */}
          <HeroBotanicalBackdrop
            ripplePulseId={ripplePulseId}
            parallaxRef={heroBackdropRef}
          />

          {/* z-3 Three.js 2.5D Transparent WebGL Petals & Dewdrops (Bottom-Up Flow + Text Repulsion) */}
          <HomeHeroCanvas sceneRef={heroSceneRef} />

          {/* z-4 Central Safe-Zone Headline & Actions */}
          <div
            ref={heroTextWrapRef}
            className="relative z-[4] mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center text-center"
          >
            <p
              ref={heroEyebrowRef}
              className="mb-6 inline-flex items-center gap-3 text-xs font-medium tracking-[0.18em] text-home-muted opacity-0 motion-reduce:opacity-100"
            >
              <span aria-hidden="true" className="h-px w-6 bg-home-azure/70" />
              <span>
                <span className="font-bodoni tracking-[0.22em]">SEREIN</span> · 静露
              </span>
              <span aria-hidden="true" className="h-px w-6 bg-home-azure/70" />
            </p>

            <h1
              id="hero-heading"
              className="font-editorial-zh mb-6 max-w-3xl text-4xl text-home-ink sm:text-5xl md:text-[3.75rem]"
            >
              <span ref={heroLine1Ref} className="block text-home-ink">
                {[..."真正的改变始于理解"].map((ch, idx) => (
                  <span
                    key={`l1-${idx}-${ch}`}
                    data-hero-char=""
                    className="inline-block opacity-0 will-change-transform motion-reduce:opacity-100"
                  >
                    {ch}
                  </span>
                ))}
                <span className="sr-only">，</span>
              </span>
              <span
                ref={heroLine2Ref}
                className="mt-1.5 block text-home-muted"
              >
                {[..."而不是焦虑。"].map((ch, idx) => (
                  <span
                    key={`l2-${idx}-${ch}`}
                    data-hero-char=""
                    className="inline-block opacity-0 will-change-transform motion-reduce:opacity-100"
                  >
                    {ch}
                  </span>
                ))}
              </span>
            </h1>

            <p
              ref={heroSubRef}
              className="mb-9 max-w-xl text-sm leading-relaxed text-home-muted opacity-0 motion-reduce:opacity-100 md:text-[15px]"
            >
              {mission}
            </p>

            <div
              ref={heroActionsRef}
              className="flex flex-wrap items-center justify-center gap-5 pb-6 opacity-0 motion-reduce:opacity-100"
            >
              <GoopButton
                finish="oil"
                tone="ink"
                dripSize={10.5}
                dripLength={40}
                gloss={0.15}
                puddles
                onMouseEnter={() => setRipplePulseId((n) => n + 1)}
                onClick={openPreview}
              >
                {labels.start}
              </GoopButton>

              <GoopButton
                href="#explore"
                finish="oil"
                tone="mist"
                dripSize={10.5}
                dripLength={40}
                gloss={0.15}
                puddles
                onClick={(e) => {
                  e.preventDefault();
                  scrollToPanel(2);
                }}
              >
                <span>探索四个空间</span>
                <span aria-hidden="true">↓</span>
              </GoopButton>
            </div>
          </div>

          {/* Bottom scroll cue pill */}
          <div className="relative z-[4] flex justify-center">
            <button
              type="button"
              onClick={() => scrollToPanel(1)}
              className="group inline-flex min-h-10 items-center gap-2 rounded-full border border-home-hairline bg-white/70 px-5 py-2 text-xs font-medium tracking-[0.14em] text-home-ink shadow-soft backdrop-blur-md transition-all hover:border-home-azure hover:bg-white/90"
            >
              <span
                aria-hidden="true"
                className="size-1.5 rounded-full bg-home-azure transition-transform duration-300 group-hover:scale-125"
              />
              <span>滑动进入 · 认识 Serein</span>
              <span
                aria-hidden="true"
                className="text-home-muted transition-transform duration-300 group-hover:translate-y-0.5"
              >
                ↓
              </span>
            </button>
          </div>
        </div>
        <div
          ref={(el) => {
            panelScrimRefs.current[0] = el;
          }}
          className="panel-scrim"
        />
      </section>

      {/* ==================== PANEL 02: ABOUT SEREIN (Sticky Paper Sheet Cover) ==================== */}
      <section
        id="about"
        ref={(el) => {
          panelRefs.current[1] = el;
        }}
        aria-labelledby="about-heading"
        className="serein-panel serein-panel-sheet border-t-[1.5px] border-chapter-02-accent/70 bg-chapter-02 z-[20]"
      >
        <div
          ref={(el) => {
            panelInnerRefs.current[1] = el;
          }}
          className="relative flex h-full w-full flex-col justify-between px-6 pt-24 pb-8 lg:px-12 md:pt-28 md:pb-10"
        >
          {/* Subtle dynamic flowing water line */}
          <svg
            aria-hidden="true"
            viewBox="0 0 1200 700"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full"
          >
            <path
              d="M 600 0 C 590 190, 140 240, 180 440 C 210 580, 560 620, 600 700"
              fill="none"
              stroke="var(--chapter-02-accent)"
              strokeOpacity="0.22"
              strokeWidth="1.1"
            />
            <path
              d="M 600 0 C 590 190, 140 240, 180 440 C 210 580, 560 620, 600 700"
              fill="none"
              stroke="var(--chapter-02-accent)"
              strokeOpacity="0.52"
              strokeWidth="1.5"
              strokeLinecap="round"
              className="water-stream-flow"
            />
          </svg>

          {/* Editorial magazine left margin rail */}
          <EditorialMarginRails
            label="CHAPTER 02 · ABOUT SEREIN"
            dotClass="bg-chapter-02-accent"
            lineClass="bg-chapter-02-accent/38"
          />

          {/* Edge out-of-focus orchid petal peek */}
          <Image
            data-edge-petal=""
            src="/textures/home/orchid-petal-blur.webp"
            alt=""
            aria-hidden="true"
            width={220}
            height={208}
            className="pointer-events-none absolute -top-10 -right-10 z-0 w-44 rotate-[28deg] opacity-40 select-none sm:w-56"
          />

          <div
            ref={(el) => {
              panelPreheatRefs.current[1] = el;
            }}
            className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center will-change-transform xl:px-8"
          >
            <div className="mb-10 max-w-3xl">
              <p className="mb-3 flex items-center gap-2.5 text-xs tracking-[0.22em] text-home-muted uppercase">
                <span className="font-bodoni text-sm font-medium text-chapter-02-accent">
                  02
                </span>
                <span>/</span>
                <span className="font-bodoni">ABOUT SEREIN</span>
                <span>· 认识静露</span>
              </p>
              <h2
                id="about-heading"
                className="font-editorial-zh text-2xl text-home-ink sm:text-4xl lg:text-[2.5rem]"
              >
                Serein · 静露，一个面向皮肤困扰者的无焦虑观察与陪伴空间
              </h2>
            </div>

            <div className="border-y border-chapter-02-accent/32">
              {PROMISES.map((item, idx) => (
                <div
                  key={item.num}
                  className={`grid grid-cols-1 gap-2.5 py-6 md:grid-cols-12 md:items-baseline md:gap-8 lg:py-8 ${
                    idx > 0 ? "border-t border-chapter-02-accent/22" : ""
                  }`}
                >
                  <div className="flex items-center gap-4 md:col-span-5">
                    <span className="font-bodoni text-sm font-medium tracking-widest text-chapter-02-accent">
                      {item.num}
                    </span>
                    <h3 className="font-editorial-zh text-base text-home-ink sm:text-lg">
                      {item.title}
                    </h3>
                  </div>
                  <p className="text-sm leading-relaxed text-home-muted md:col-span-7 sm:text-[15px]">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="relative z-10 flex justify-center">
            <button
              type="button"
              onClick={() => scrollToPanel(2)}
              className="group inline-flex min-h-10 items-center gap-2 rounded-full border border-chapter-02-accent/35 bg-white/70 px-5 py-2 text-xs font-medium tracking-[0.14em] text-home-ink shadow-soft backdrop-blur-md transition-all hover:border-chapter-02-accent hover:bg-white/92"
            >
              <span
                aria-hidden="true"
                className="size-1.5 rounded-full bg-chapter-02-accent"
              />
              <span>滑动进入 · 日常生活</span>
              <span aria-hidden="true" className="text-home-muted">
                ↓
              </span>
            </button>
          </div>
        </div>
        <div
          ref={(el) => {
            panelScrimRefs.current[1] = el;
          }}
          className="panel-scrim"
        />
      </section>

      {/* ==================== PANELS 03-06: 4 FULL-SCREEN STICKY SHOWCASE CARDS ==================== */}
      {FEATURE_PANELS.map((card) => {
        const theme = FEATURE_CHAPTER_THEMES[card.themeKey];
        const isVisualLeft = card.align === "visual-left";
        const isLast = card.panelIndex === 5;
        const streamPath = isVisualLeft
          ? "M 600 0 C 560 180, 1020 220, 990 420 C 960 580, 620 620, 600 700"
          : "M 600 0 C 640 180, 180 220, 210 420 C 240 580, 580 620, 600 700";

        return (
          <section
            key={card.id}
            id={card.id}
            ref={(el) => {
              panelRefs.current[card.panelIndex] = el;
            }}
            aria-labelledby={`${card.id}-heading`}
            className={`serein-panel serein-panel-sheet ${theme.panelBg} ${theme.panelTopBorder} ${card.zClass}`}
          >
            <div
              ref={(el) => {
                panelInnerRefs.current[card.panelIndex] = el;
              }}
              className="relative flex h-full w-full flex-col justify-between px-6 pt-24 pb-6 lg:px-12 md:pt-28 md:pb-8"
            >
              {/* Flowing subtle water stream */}
              <svg
                aria-hidden="true"
                viewBox="0 0 1200 700"
                preserveAspectRatio="none"
                className="pointer-events-none absolute inset-0 h-full w-full"
              >
                <path
                  d={streamPath}
                  fill="none"
                  stroke={theme.streamStroke}
                  strokeOpacity="0.24"
                  strokeWidth="1.1"
                />
                <path
                  d={streamPath}
                  fill="none"
                  stroke={theme.streamStroke}
                  strokeOpacity="0.54"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  className="water-stream-flow"
                />
              </svg>

              {/* Editorial magazine left margin rail */}
              <EditorialMarginRails
                label={`CHAPTER ${card.chapterNum} · ${card.english}`}
                dotClass={theme.dotClass}
                lineClass={theme.lineClass}
              />

              {/* Outer-edge out-of-focus orchid petal peek */}
              <Image
                data-edge-petal=""
                src="/textures/home/orchid-petal-blur.webp"
                alt=""
                aria-hidden="true"
                width={220}
                height={208}
                className={`pointer-events-none absolute z-0 w-40 opacity-40 select-none sm:w-52 ${theme.edgePetalPos}`}
              />

              <div
                ref={(el) => {
                  panelPreheatRefs.current[card.panelIndex] = el;
                }}
                className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center will-change-transform xl:px-8"
              >
                <article className="group relative flex flex-col justify-center py-6 sm:py-10">
                  <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-16">
                    <div
                      data-chapter-visual=""
                      className={`relative will-change-transform lg:col-span-6 lg:scale-110 ${
                        isVisualLeft ? "lg:order-1" : "lg:order-2"
                      }`}
                    >
                      <div
                        className="h-full w-full will-change-transform"
                        style={{
                          transform:
                            "translate3d(calc(var(--px, 0px) * 0.75), calc(var(--py, 0px) * 0.75), 0)",
                        }}
                      >
                        {card.visual}
                      </div>
                    </div>

                    <div
                      data-chapter-copy=""
                      className={`flex flex-col items-start will-change-transform lg:col-span-6 ${
                        isVisualLeft ? "lg:order-2" : "lg:order-1"
                      }`}
                    >
                      <div className="mb-4 flex items-center gap-2.5">
                        <span
                          aria-hidden="true"
                          className={`size-2 rounded-full transition-transform duration-300 group-hover:scale-125 ${theme.dotClass}`}
                        />
                        <span
                          className={`font-bodoni text-sm font-medium tracking-[0.2em] uppercase ${theme.eyebrowClass}`}
                        >
                          {card.chapterNum} / {card.english}
                        </span>
                        <span className="text-xs text-home-muted">
                          · {card.title}
                        </span>
                      </div>

                      <h2
                        id={`${card.id}-heading`}
                        className="font-editorial-zh mb-5 text-3xl text-home-ink sm:text-4xl lg:text-[2.6rem]"
                      >
                        {card.poeticLead}
                      </h2>

                      <p className="mb-7 max-w-lg text-sm leading-relaxed text-home-muted sm:text-base">
                        {card.description}
                      </p>

                      <div
                        aria-hidden="true"
                        className={`mb-6 h-px w-full ${theme.lineClass}`}
                      />

                      <ul className="mb-7 flex flex-wrap gap-2">
                        {card.tags.map((tag) => (
                          <li
                            key={tag}
                            className={`rounded-full px-3.5 py-1 text-xs ${theme.tagClass}`}
                          >
                            {tag}
                          </li>
                        ))}
                      </ul>

                      <div className="flex flex-wrap items-center gap-4 pb-4">
                        <GoopButton
                          href={card.href}
                          finish="oil"
                          tone="ink"
                          goopColor={theme.primaryGoopColor}
                          dripSize={10.5}
                          dripLength={40}
                          gloss={0.15}
                          puddles
                        >
                          <span>{card.actionLabel}</span>
                          <span
                            aria-hidden="true"
                            className="transition-transform duration-300 group-hover:translate-x-1"
                          >
                            →
                          </span>
                        </GoopButton>

                        {card.showProfileWizard ? (
                          <GoopButton
                            finish="oil"
                            tone="mist"
                            goopColor="var(--chapter-06-soft)"
                            dripSize={10.5}
                            dripLength={40}
                            gloss={0.15}
                            puddles
                            onClick={openPreview}
                          >
                            开始皮肤档案
                          </GoopButton>
                        ) : null}

                        {card.secondaryLink ? (
                          <Link
                            href={card.secondaryLink.href}
                            className="inline-flex min-h-11 items-center px-3 text-sm text-home-muted underline decoration-home-hairline underline-offset-4 transition-colors hover:text-home-ink"
                          >
                            {card.secondaryLink.label}
                          </Link>
                        ) : null}
                      </div>
                    </div>
                  </div>
                </article>
              </div>

              {isLast ? (
                <div className="relative z-10 mx-auto mt-4 flex w-full max-w-5xl flex-col items-center gap-4 xl:px-8">
                  <footer className="flex w-full flex-col items-start justify-between gap-4 border-t border-chapter-06-accent/30 pt-4 md:flex-row md:items-center">
                    <div className="flex flex-col gap-2 md:flex-row md:items-center md:gap-6">
                      <SereinLogo compact />
                      <p className="font-editorial-zh text-xs text-home-muted">
                        {slogan}
                      </p>
                    </div>
                    <a
                      href="#top"
                      onClick={(e) => {
                        e.preventDefault();
                        scrollToPanel(0);
                      }}
                      className="inline-flex min-h-10 items-center text-xs text-home-muted transition-colors hover:text-home-ink"
                    >
                      {labels.top} ↑
                    </a>
                  </footer>
                </div>
              ) : (
                <div className="relative z-10 flex justify-center">
                  <button
                    type="button"
                    onClick={() => scrollToPanel(card.panelIndex + 1)}
                    className={`group inline-flex min-h-10 items-center gap-2 rounded-full border px-5 py-2 text-xs font-medium tracking-[0.14em] shadow-soft backdrop-blur-md transition-all ${theme.nextPillClass}`}
                  >
                    <span
                      aria-hidden="true"
                      className={`size-1.5 rounded-full ${theme.dotClass}`}
                    />
                    <span>{card.nextLabel}</span>
                    <span aria-hidden="true" className="text-home-muted">
                      ↓
                    </span>
                  </button>
                </div>
              )}
            </div>

            {!isLast ? (
              <div
                ref={(el) => {
                  panelScrimRefs.current[card.panelIndex] = el;
                }}
                className="panel-scrim"
              />
            ) : null}
          </section>
        );
      })}

      {/* Cross-boundary out-of-focus foreground petals bridging 01 Hero -> 02 About Serein (z-[25] > Panel 02 z-[20]) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[25] overflow-hidden"
      >
        <Image
          ref={bridgePetalLeftRef}
          src="/textures/home/orchid-petal-blur.webp"
          alt=""
          width={240}
          height={226}
          className="absolute bottom-0 left-[12%] w-44 opacity-0 select-none sm:w-56"
        />
        <Image
          ref={bridgePetalRightRef}
          src="/textures/home/orchid-petal-blur.webp"
          alt=""
          width={220}
          height={208}
          className="absolute right-[14%] bottom-0 w-36 opacity-0 select-none sm:w-48"
        />
      </div>

      {/* Interactive right-side 6-chapter dot rail */}
      <nav
        aria-label="章节快速跳转"
        className="fixed top-1/2 right-4 z-[75] hidden -translate-y-1/2 flex-col items-end gap-2.5 md:flex lg:right-7"
      >
        <span
          aria-hidden="true"
          className="font-bodoni mb-1 text-[10px] tracking-[0.22em] text-home-muted/75"
        >
          {CHAPTER_RAIL_ITEMS[activeChapter]?.num ?? "01"} / 06
        </span>

        <div className="relative flex flex-col items-center gap-2.5 py-1">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-2 bottom-2 w-px bg-home-ink/12"
          />
          {CHAPTER_RAIL_ITEMS.map((item, idx) => {
            const isActive = activeChapter === idx;
            return (
              <button
                key={item.num}
                type="button"
                onClick={() => scrollToPanel(idx)}
                aria-label={`跳转到 ${item.num} · ${item.label}`}
                aria-current={isActive ? "step" : undefined}
                className="group relative flex h-6 w-6 items-center justify-center focus-visible:outline-none"
              >
                <span className="pointer-events-none absolute right-8 flex items-center gap-1.5 rounded-full border border-home-hairline bg-white/88 px-2.5 py-1 text-[11px] font-medium whitespace-nowrap text-home-ink opacity-0 shadow-soft backdrop-blur-md transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100 translate-x-1">
                  <span className="font-bodoni text-[10px] text-home-muted">
                    {item.num}
                  </span>
                  <span>{item.label}</span>
                </span>
                <span
                  aria-hidden="true"
                  className={`relative z-10 rounded-full transition-all duration-300 ${
                    isActive
                      ? `h-5 w-1.5 ${item.dotClass} shadow-[0_0_0_3px_rgba(255,255,255,0.65)]`
                      : "h-2 w-2 bg-home-ink/24 group-hover:scale-125 group-hover:bg-home-ink/58"
                  }`}
                />
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
