"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { GoopButton } from "./goop-button";

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);
  return reduced;
}

/* ==================== 02 · REALITY & DATA (Warm Sand #f5f3e9) ==================== */
export function RealityDataEditorialSpread({ isActive }: { isActive: boolean }) {
  const reduced = usePrefersReducedMotion();
  const hasCountedRef = useRef(false);
  const [pctMain, setPctMain] = useState(85);
  const [pctGlobal, setPctGlobal] = useState(9.4);

  useEffect(() => {
    if (!isActive || hasCountedRef.current) return;
    hasCountedRef.current = true;
    if (reduced) return;

    const proxy = { main: 0, global: 0 };
    gsap.to(proxy, {
      main: 85,
      global: 9.4,
      duration: 1.0,
      ease: "power3.out",
      onUpdate: () => {
        setPctMain(Math.round(proxy.main));
        setPctGlobal(Number(proxy.global.toFixed(1)));
      },
      onComplete: () => {
        setPctMain(85);
        setPctGlobal(9.4);
      },
    });
  }, [isActive, reduced]);

  return (
    <div className="relative mx-auto flex w-full max-w-5xl flex-col justify-center">
      {/* Upper hero stat directly on borderless sand canvas */}
      <div
        data-apple-heading=""
        className="mb-10 flex flex-col gap-5 will-change-transform md:mb-12 md:flex-row md:items-end md:gap-10"
      >
        <p className="font-bodoni tabular-nums text-[clamp(5.2rem,11vw,8.8rem)] leading-[0.92] font-normal tracking-[-0.03em] text-ink-black">
          {pctMain}
          <span className="text-[0.52em] align-top">%</span>
        </p>
        <div className="max-w-md pb-2">
          <p className="font-bodoni mb-2.5 text-xs tracking-[0.26em] text-warm-gray uppercase">
            02 &nbsp;/&nbsp; REALITY &amp; DATA
          </p>
          <p className="font-editorial-zh text-xl leading-[1.45] text-ink-black sm:text-2xl">
            12–24 岁的年轻成人中，绝大多数都曾经历过不同程度的痤疮困扰。
          </p>
        </div>
      </div>

      {/* Lower borderless, shadowless Apple flat tiles */}
      <div
        data-apple-reveal=""
        className="grid grid-cols-1 gap-5 will-change-transform md:grid-cols-12"
      >
        <div className="rounded-[28px] bg-canvas-cream p-8 md:col-span-5">
          <p className="font-bodoni tabular-nums mb-2 text-5xl leading-none tracking-[-0.02em] text-ink-black">
            {pctGlobal.toFixed(1)}
            <span className="text-2xl align-top">%</span>
          </p>
          <p className="text-[15px] leading-[1.6] text-charcoal">
            全球任意时刻处于活跃状态的比例，且越来越多人将这份波动带入 20–40 岁的日常。
          </p>
        </div>

        <div className="flex flex-col justify-between rounded-[28px] bg-starlight p-8 md:col-span-7">
          <p className="font-editorial-zh text-xl leading-[1.55] text-ink-black sm:text-2xl">
            “哪怕只是轻微的程度，有时也会带来很重的情绪消耗。”
          </p>
          <p className="mt-5 text-xs leading-relaxed text-charcoal">
            多项皮肤科系统综述均观察到：皮肤起伏与情绪紧张、社交回避之间常有同步变化。
          </p>
        </div>
      </div>

      <p className="mt-7 text-xs text-warm-gray">
        数据来源：Yale Medicine / NIH 流行病学综述 · Global Burden of Disease（GBD）研究 · AAD 及 HRQoL 系统综述
      </p>
    </div>
  );
}

/* ==================== 03 · ABOUT SEREIN (Warm Cream #fdfcf5) ==================== */
const PROMISES = [
  {
    num: "01",
    title: "按自己的节奏轻记录",
    detail: "没有断签红点与打卡焦虑，未填的空白永远不会被当成 0。",
  },
  {
    num: "02",
    title: "并排对照，克制不做诊断",
    detail: "把作息、情绪与皮肤状态放在同一条时间线上，只陈述观察到的同步变化。",
  },
  {
    num: "03",
    title: "仅留本机浏览器，隐私归你",
    detail: "无需注册、不上传云端，记录保存在本机浏览器中，可随时导出或清除。",
  },
] as const;

export function AboutEditorialSpread() {
  return (
    <div className="relative mx-auto grid w-full max-w-5xl grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
      <div data-apple-heading="" className="will-change-transform lg:col-span-6">
        <p className="font-bodoni mb-4 text-xs tracking-[0.26em] text-warm-gray uppercase">
          03 &nbsp;/&nbsp; ABOUT SEREIN
        </p>
        <h2
          id="about-heading"
          className="font-editorial-zh mb-5 text-[clamp(2.2rem,4.1vw,3.5rem)] leading-[1.18] tracking-[0.01em] text-ink-black"
        >
          所以我们做了
          <br />
          Serein · 静露。
        </h2>
        <p className="max-w-md text-[17px] leading-[1.58] text-charcoal">
          困扰本身已经很消耗心力了，记录和寻找方法的过程，不该再增加新的焦虑。
        </p>
      </div>

      {/* Completely borderless, cardless promise list relying on weight & whitespace */}
      <div
        data-apple-reveal=""
        className="space-y-8 will-change-transform lg:col-span-6"
      >
        {PROMISES.map((item) => (
          <div
            key={item.num}
            className="group transition-transform duration-300 hover:translate-x-1"
          >
            <div className="mb-1.5 flex items-baseline gap-4">
              <span className="font-bodoni tabular-nums text-xs tracking-[0.2em] text-warm-gray">
                {item.num}
              </span>
              <h3 className="font-editorial-zh text-xl text-ink-black">
                {item.title}
              </h3>
            </div>
            <p className="pl-8 text-[15px] leading-[1.6] text-charcoal">
              {item.detail}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ==================== 04 · DAILY (Warm Sand #f5f3e9) ==================== */
const MOOD_OPTIONS = [
  { label: "平静", subtitle: "松弛、呼吸平稳", bars: [42, 62, 78, 66, 82, 74, 92] },
  { label: "略疲惫", subtitle: "早点休息就很好", bars: [68, 56, 48, 62, 52, 44, 58] },
  { label: "有压力", subtitle: "允许自己慢下来", bars: [55, 74, 60, 42, 58, 64, 46] },
  { label: "暂不填", subtitle: "留白同样被尊重", bars: [46, 52, 64, 58, 68, 62, 70] },
] as const;

export function DailyEditorialSpread({ isActive }: { isActive: boolean }) {
  const reduced = usePrefersReducedMotion();
  const [moodIdx, setMoodIdx] = useState(0);
  const [manual, setManual] = useState(false);

  useEffect(() => {
    if (!isActive || manual || reduced) return;
    const timer = window.setInterval(() => {
      setMoodIdx((prev) => (prev + 1) % MOOD_OPTIONS.length);
    }, 2600);
    return () => window.clearInterval(timer);
  }, [isActive, manual, reduced]);

  const currentMood = MOOD_OPTIONS[moodIdx] ?? MOOD_OPTIONS[0];

  return (
    <div className="relative mx-auto flex w-full max-w-5xl flex-col items-center">
      <div
        data-apple-heading=""
        className="mb-8 flex w-full flex-col gap-2 text-center will-change-transform md:mb-10"
      >
        <p className="font-bodoni text-xs tracking-[0.26em] text-warm-gray uppercase">
          04 &nbsp;/&nbsp; DAILY
        </p>
        <h2
          id="explore-heading"
          className="font-editorial-zh text-[clamp(2.2rem,4.4vw,3.6rem)] leading-[1.14] tracking-[0.01em] text-ink-black"
        >
          今天的状态，轻点就够。
        </h2>
        <p className="mx-auto max-w-md text-[17px] leading-[1.52] text-charcoal">
          睡眠、运动与情绪感受。无需打卡，随时留白。
        </p>
      </div>

      {/* Borderless, shadowless cream panel on sand canvas */}
      <div
        data-apple-reveal=""
        className="w-full max-w-3xl rounded-[28px] bg-canvas-cream p-7 will-change-transform sm:p-10"
      >
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 sm:items-center">
          <div>
            <p className="mb-1 text-xs text-warm-gray">昨晚睡眠</p>
            <p className="font-bodoni tabular-nums mb-5 text-4xl text-ink-black">
              7.5 <span className="font-sans text-sm text-charcoal">小时</span>
            </p>
            <div className="flex items-end gap-2">
              {currentMood.bars.map((pct, i) => (
                <span
                  key={i}
                  className="flex h-16 flex-1 items-end rounded-full bg-soft-sand p-0.5"
                >
                  <span
                    style={{ height: `${pct}%` }}
                    className={`w-full rounded-full transition-all duration-700 ease-out ${
                      i === 6 ? "bg-home-ink" : "bg-home-ink/22"
                    }`}
                  />
                </span>
              ))}
            </div>
          </div>

          <div className="flex flex-col justify-between gap-6">
            <div>
              <p className="mb-1 text-xs text-warm-gray">此刻情绪</p>
              <p className="font-editorial-zh text-2xl text-ink-black transition-opacity duration-300">
                {currentMood.label}
              </p>
              <p className="mt-1 text-sm text-charcoal">
                {currentMood.subtitle}
              </p>
            </div>

            {/* Apple segmented pill with smooth spring slide */}
            <div
              role="tablist"
              aria-label="情绪感受示例"
              className="relative grid grid-cols-4 rounded-full bg-soft-sand p-1"
            >
              <span
                aria-hidden="true"
                style={{
                  transform: `translateX(${moodIdx * 100}%)`,
                  transition: "transform 480ms cubic-bezier(0.32, 0.72, 0, 1)",
                }}
                className="pointer-events-none absolute top-1 bottom-1 left-1 w-[calc((100%-0.5rem)/4)] rounded-full bg-paper-white"
              />
              {MOOD_OPTIONS.map((opt, idx) => (
                <button
                  key={opt.label}
                  type="button"
                  role="tab"
                  aria-selected={moodIdx === idx}
                  onClick={() => {
                    setManual(true);
                    setMoodIdx(idx);
                  }}
                  className={`relative z-10 min-h-9 rounded-full text-xs transition-colors ${
                    moodIdx === idx
                      ? "font-medium text-ink-black"
                      : "text-warm-gray hover:text-ink-black"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-8 pb-4">
        <GoopButton
          href="/checkin"
          finish="oil"
          tone="ink"
          goopColor="var(--ink-primary)"
          dripSize={10.5}
          dripLength={40}
          gloss={0.15}
          puddles
        >
          <span>记录今日日常</span>
          <span aria-hidden="true">→</span>
        </GoopButton>
      </div>
    </div>
  );
}

/* ==================== 05 · TRENDS (Warm Cream #fdfcf5) ==================== */
export function TrendsEditorialSpread() {
  return (
    <div className="relative mx-auto flex w-full max-w-5xl flex-col items-center">
      <div
        data-apple-heading=""
        className="mb-8 flex w-full flex-col gap-2 text-center will-change-transform md:mb-10"
      >
        <p className="font-bodoni text-xs tracking-[0.26em] text-warm-gray uppercase">
          05 &nbsp;/&nbsp; TRENDS
        </p>
        <h2
          id="card-trends-heading"
          className="font-editorial-zh text-[clamp(2.2rem,4.4vw,3.6rem)] leading-[1.14] tracking-[0.01em] text-ink-black"
        >
          变化，自己会说话。
        </h2>
        <p className="mx-auto max-w-md text-[17px] leading-[1.52] text-charcoal">
          把作息波动与皮肤状态并排对照，只陈述观察到的同步变化。
        </p>
      </div>

      {/* Apple Health Bento pair: 2/3 sand chart + 1/3 starlight stat (borderless, zero shadow) */}
      <div
        data-apple-reveal=""
        className="grid w-full max-w-4xl grid-cols-1 gap-5 will-change-transform md:grid-cols-12"
      >
        <div className="flex flex-col justify-between rounded-[28px] bg-soft-sand p-7 sm:p-9 md:col-span-8">
          <div className="mb-4 flex items-center justify-between">
            <span className="text-sm font-medium text-ink-black">
              7 日同步观察
            </span>
            <span className="text-xs text-warm-gray">
              作息曲线 · 皮肤虚线
            </span>
          </div>

          <svg
            aria-hidden="true"
            viewBox="0 0 460 156"
            className="h-36 w-full"
          >
            {[32, 74, 116].map((y) => (
              <line
                key={y}
                x1="12"
                y1={y}
                x2="448"
                y2={y}
                stroke="var(--sandstone)"
                strokeWidth="1"
              />
            ))}

            {/* Blank gap band — fades in as stroke finishes drawing */}
            <g data-trends-gap="" className="opacity-0">
              <rect
                x="206"
                y="22"
                width="74"
                height="100"
                rx="12"
                fill="var(--canvas-cream)"
              />
              <text
                x="243"
                y="76"
                textAnchor="middle"
                fontSize="10"
                fill="var(--warm-gray)"
              >
                未填留白
              </text>
            </g>

            {/* Primary rhythm stroke (drawn by GSAP ScrollTrigger) */}
            <path
              data-trends-stroke=""
              d="M 24 102 C 84 92, 130 48, 194 58 C 258 68, 304 38, 368 44 L 434 38"
              fill="none"
              stroke="var(--ink-black)"
              strokeWidth="2.2"
              strokeLinecap="round"
            />

            {/* Secondary skin observation dashed stroke */}
            <path
              data-trends-stroke=""
              d="M 24 118 C 84 108, 130 78, 192 80"
              fill="none"
              stroke="var(--chapter-04-accent)"
              strokeWidth="2.2"
              strokeDasharray="4 6"
              strokeLinecap="round"
            />
            <path
              data-trends-stroke=""
              d="M 294 68 C 344 58, 386 62, 434 50"
              fill="none"
              stroke="var(--chapter-04-accent)"
              strokeWidth="2.2"
              strokeDasharray="4 6"
              strokeLinecap="round"
            />

            {["D1", "D2", "D3", "D4", "D5", "D6", "D7"].map((d, i) => (
              <text
                key={d}
                x={24 + i * 68}
                y="146"
                textAnchor="middle"
                fontSize="10"
                fill="var(--warm-gray)"
              >
                {d}
              </text>
            ))}
          </svg>
        </div>

        <div className="flex flex-col justify-between rounded-[28px] bg-starlight p-7 sm:p-9 md:col-span-4">
          <span className="font-bodoni text-[11px] tracking-[0.22em] text-warm-gray uppercase">
            DATA ETHICS
          </span>
          <div className="my-5">
            <p className="font-editorial-zh text-4xl tracking-tight text-ink-black">
              未填 ≠ 0
            </p>
            <p className="mt-3 text-sm leading-[1.6] text-charcoal">
              没有记录的日子不会被默认置 0，避免虚假波动干扰趋势。
            </p>
          </div>
          <span className="text-xs font-medium text-ink-black">
            克制表达 · 不做诊断
          </span>
        </div>
      </div>

      <div className="mt-8 pb-4">
        <GoopButton
          href="/trends"
          finish="oil"
          tone="ink"
          goopColor="var(--ink-primary)"
          dripSize={10.5}
          dripLength={40}
          gloss={0.15}
          puddles
        >
          <span>查看同步趋势</span>
          <span aria-hidden="true">→</span>
        </GoopButton>
      </div>
    </div>
  );
}

/* ==================== 06 · COMMUNITY (Warm Sand #f5f3e9, Lyric Spotlight) ==================== */
const COMMUNITY_QUOTES = [
  "“先照顾好作息就很好了，允许自己慢一点。”",
  "“熬夜后泛红，今天只记下了睡眠和情绪，忽然没那么紧绷了。”",
  "“不需要先变完美，才值得被温柔地看见与倾听。”",
] as const;

export function CommunityEditorialSpread({ isActive }: { isActive: boolean }) {
  const reduced = usePrefersReducedMotion();
  const [focusIdx, setFocusIdx] = useState(1);

  useEffect(() => {
    if (!isActive || reduced) return;
    const timer = window.setInterval(() => {
      setFocusIdx((prev) => (prev + 1) % COMMUNITY_QUOTES.length);
    }, 3800);
    return () => window.clearInterval(timer);
  }, [isActive, reduced]);

  return (
    <div className="relative mx-auto flex w-full max-w-4xl flex-col items-center text-center">
      <div data-apple-heading="" className="mb-10 will-change-transform md:mb-12">
        <p className="font-bodoni mb-3 text-xs tracking-[0.26em] text-warm-gray uppercase">
          06 &nbsp;/&nbsp; COMMUNITY
        </p>
        <h2
          id="card-community-heading"
          className="font-editorial-zh text-[clamp(2.2rem,4.4vw,3.6rem)] leading-[1.14] tracking-[0.01em] text-ink-black"
        >
          真实的皮肤，不需要滤镜。
        </h2>
      </div>

      {/* Apple Music lyric-style vertical spotlight stack — zero card borders */}
      <div
        data-apple-reveal=""
        className="flex w-full flex-col items-center gap-6 py-2 will-change-transform sm:gap-8"
      >
        {COMMUNITY_QUOTES.map((quote, idx) => {
          const isFocused = idx === focusIdx;
          return (
            <button
              key={quote}
              type="button"
              onClick={() => setFocusIdx(idx)}
              className="w-full max-w-3xl cursor-pointer transition-all duration-700 ease-out focus-visible:outline-none"
              style={{
                opacity: isFocused ? 1 : 0.25,
                transform: isFocused ? "scale(1)" : "scale(0.92)",
                filter: isFocused ? "blur(0px)" : "blur(1.8px)",
              }}
            >
              <span
                className={`font-editorial-zh block leading-[1.48] text-ink-black ${
                  isFocused
                    ? "text-[clamp(1.35rem,2.6vw,2.05rem)]"
                    : "text-[clamp(1.05rem,1.9vw,1.45rem)]"
                }`}
              >
                {quote}
              </span>
            </button>
          );
        })}
      </div>

      <p className="mt-8 text-xs tracking-[0.14em] text-warm-gray">
        无滤镜真实 &nbsp;·&nbsp; 心理舒适开关 &nbsp;·&nbsp; 匿名陪伴
      </p>

      <div className="mt-8 pb-4">
        <GoopButton
          href="/community"
          finish="oil"
          tone="ink"
          goopColor="var(--ink-primary)"
          dripSize={10.5}
          dripLength={40}
          gloss={0.15}
          puddles
        >
          <span>进入温和社区</span>
          <span aria-hidden="true">→</span>
        </GoopButton>
      </div>
    </div>
  );
}

/* ==================== 07 · SKIN (Warm Cream #fdfcf5, Interactive 3-State Demo) ==================== */
const TRI_STATES = [
  {
    key: "empty",
    label: "未填",
    headline: "留空就好",
    detail: "没记录的日子，留空就好，永远不会被算成 0。",
  },
  {
    key: "uncertain",
    label: "不确定",
    headline: "允许模糊",
    detail: "拿不准的时候，诚实标记不确定，不强迫自己下结论。",
  },
  {
    key: "zero",
    label: "明确为 0",
    headline: "由你确认",
    detail: "只有你亲口确认，这一天才会被记为 0。",
  },
] as const;

export function SkinEditorialSpread({
  isActive,
  onOpenProfile,
}: {
  isActive: boolean;
  onOpenProfile: () => void;
}) {
  const reduced = usePrefersReducedMotion();
  const [stateIdx, setStateIdx] = useState(0);
  const [manual, setManual] = useState(false);

  useEffect(() => {
    if (!isActive || manual || reduced) return;
    const timer = window.setInterval(() => {
      setStateIdx((prev) => (prev + 1) % TRI_STATES.length);
    }, 3000);
    return () => window.clearInterval(timer);
  }, [isActive, manual, reduced]);

  const current = TRI_STATES[stateIdx] ?? TRI_STATES[0];

  return (
    <div className="relative mx-auto flex w-full max-w-4xl flex-col items-center text-center">
      <div
        data-apple-heading=""
        className="mb-8 will-change-transform md:mb-10"
      >
        <p className="font-bodoni mb-3 text-xs tracking-[0.26em] text-warm-gray uppercase">
          07 &nbsp;/&nbsp; SKIN ARCHIVE
        </p>
        <h2
          id="card-skin-heading"
          className="font-editorial-zh mb-3 text-[clamp(2.2rem,4.4vw,3.6rem)] leading-[1.14] tracking-[0.01em] text-ink-black"
        >
          你的皮肤，值得被温柔记录。
        </h2>
        <p className="mx-auto max-w-md text-[17px] leading-[1.52] text-charcoal">
          无需注册，所有记录仅保存在本机浏览器中。
        </p>
      </div>

      {/* Borderless, shadowless warm sand interactive stage */}
      <div
        data-apple-reveal=""
        className="w-full max-w-2xl rounded-[28px] bg-soft-sand px-7 py-10 will-change-transform sm:px-12 sm:py-12"
      >
        <div
          role="tablist"
          aria-label="三态记录语义演示"
          className="relative mx-auto grid max-w-sm grid-cols-3 rounded-full bg-canvas-cream p-1"
        >
          <span
            aria-hidden="true"
            style={{
              transform: `translateX(${stateIdx * 100}%)`,
              transition: "transform 480ms cubic-bezier(0.32, 0.72, 0, 1)",
            }}
            className="pointer-events-none absolute top-1 bottom-1 left-1 w-[calc((100%-0.5rem)/3)] rounded-full bg-paper-white"
          />
          {TRI_STATES.map((item, idx) => (
            <button
              key={item.key}
              type="button"
              role="tab"
              aria-selected={stateIdx === idx}
              onClick={() => {
                setManual(true);
                setStateIdx(idx);
              }}
              className={`relative z-10 min-h-10 rounded-full text-sm transition-colors ${
                stateIdx === idx
                  ? "font-medium text-ink-black"
                  : "text-warm-gray hover:text-ink-black"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="mt-8 min-h-[4.5rem]">
          <p className="font-editorial-zh text-2xl text-ink-black transition-opacity duration-300">
            {current.headline}
          </p>
          <p className="mx-auto mt-2 max-w-md text-[15px] leading-[1.6] text-charcoal">
            {current.detail}
          </p>
        </div>
      </div>

      {/* Original GoopButton colors preserved verbatim */}
      <div className="mt-9 flex flex-wrap items-center justify-center gap-4 pb-5">
        <GoopButton
          href="/skin"
          finish="oil"
          tone="ink"
          goopColor="var(--chapter-06-accent)"
          dripSize={10.5}
          dripLength={40}
          gloss={0.15}
          puddles
        >
          <span>进入皮肤观察</span>
          <span aria-hidden="true">→</span>
        </GoopButton>

        <GoopButton
          finish="oil"
          tone="mist"
          goopColor="var(--chapter-06-soft)"
          dripSize={10.5}
          dripLength={40}
          gloss={0.15}
          puddles
          onClick={onOpenProfile}
        >
          开始皮肤档案
        </GoopButton>

        <Link
          href="/daily-log"
          className="inline-flex min-h-11 items-center px-2 text-sm text-charcoal underline decoration-sandstone underline-offset-4 transition-colors hover:text-ink-black"
        >
          今日皮肤记录
        </Link>
      </div>
    </div>
  );
}
