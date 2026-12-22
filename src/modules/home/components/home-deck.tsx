"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { useOpenPreview } from "@/modules/skin";
import { registerLiquidLenis } from "@/shared/components/liquid-page-transition";
import { mission, slogan } from "@/shared/content/original";
import { labels } from "@/shared/content/ui";
import type { HomeHeroScene } from "../lib/hero-scene";
import {
  AboutEditorialSpread,
  CommunityEditorialSpread,
  DailyEditorialSpread,
  RealityDataEditorialSpread,
  SkinEditorialSpread,
  TrendsEditorialSpread,
} from "./editorial-spreads";
import { GoopButton } from "./goop-button";
import { HeroBotanicalBackdrop } from "./hero-botanical-backdrop";
import { SereinLogo } from "./serein-logo";
import { SereinPetalBridges } from "./serein-petal-bridges";

const HomeHeroCanvas = dynamic(
  () => import("./home-hero-canvas").then((m) => m.HomeHeroCanvas),
  { ssr: false },
);

const CHAPTER_RAIL_ITEMS = [
  { num: "01", label: "序章", dotClass: "bg-home-azure" },
  { num: "02", label: "现实", dotClass: "bg-ink-black" },
  { num: "03", label: "认识", dotClass: "bg-chapter-02-accent" },
  { num: "04", label: "日常", dotClass: "bg-chapter-03-accent" },
  { num: "05", label: "趋势", dotClass: "bg-chapter-04-accent" },
  { num: "06", label: "社区", dotClass: "bg-chapter-05-accent" },
  { num: "07", label: "皮肤", dotClass: "bg-chapter-06-accent" },
] as const;

interface FeaturePanelSpec {
  id: string;
  panelIndex: number;
  zClass: string;
  nextLabel: string;
}

const FEATURE_PANELS: FeaturePanelSpec[] = [
  {
    id: "about",
    panelIndex: 2,
    zClass: "z-[30]",
    nextLabel: "滑动进入 · 日常生活",
  },
  {
    id: "explore",
    panelIndex: 3,
    zClass: "z-[40]",
    nextLabel: "滑动进入 · 同步趋势",
  },
  {
    id: "card-trends",
    panelIndex: 4,
    zClass: "z-[50]",
    nextLabel: "滑动进入 · 社区分享",
  },
  {
    id: "card-community",
    panelIndex: 5,
    zClass: "z-[60]",
    nextLabel: "滑动进入 · 皮肤管理",
  },
  {
    id: "card-skin",
    panelIndex: 6,
    zClass: "z-[70]",
    nextLabel: "回到首屏",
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

          // 2. Apple-style Scale Reveal + gentle 24px -> 0px heading lift
          const revealEl = panel.querySelector<HTMLElement>("[data-apple-reveal]");
          if (revealEl) {
            gsap.fromTo(
              revealEl,
              { scale: 0.96, opacity: 0.4 },
              {
                scale: 1,
                opacity: 1,
                ease: "none",
                scrollTrigger: {
                  trigger: panel,
                  start: "top 82%",
                  end: "top 20%",
                  scrub: 0.65,
                },
              },
            );
          }

          const headingEl = panel.querySelector<HTMLElement>("[data-apple-heading]");
          if (headingEl) {
            gsap.fromTo(
              headingEl,
              { y: 24, opacity: 0.3 },
              {
                y: 0,
                opacity: 1,
                ease: "none",
                scrollTrigger: {
                  trigger: panel,
                  start: "top 80%",
                  end: "top 24%",
                  scrub: 0.6,
                },
              },
            );
          }

          // 05 TRENDS: SVG stroke draw along scroll progress + gap band fade-in
          const trendStrokes = Array.from(
            panel.querySelectorAll<SVGPathElement>("[data-trends-stroke]"),
          );
          if (trendStrokes.length > 0) {
            trendStrokes.forEach((path) => {
              const len = path.getTotalLength();
              gsap.set(path, {
                strokeDasharray: len,
                strokeDashoffset: len,
              });
              gsap.to(path, {
                strokeDashoffset: 0,
                ease: "none",
                scrollTrigger: {
                  trigger: panel,
                  start: "top 78%",
                  end: "top 24%",
                  scrub: 0.7,
                },
              });
            });
          }

          const trendGap = panel.querySelector<HTMLElement | SVGGElement>("[data-trends-gap]");
          if (trendGap) {
            gsap.fromTo(
              trendGap,
              { opacity: 0 },
              {
                opacity: 1,
                ease: "none",
                scrollTrigger: {
                  trigger: panel,
                  start: "top 48%",
                  end: "top 20%",
                  scrub: 0.6,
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

        // 4. Choreographed cross-boundary orchid petal bridges for all 6 seams (01->02 ... 06->07)
        if (!prefersReduced) {
          const seamTrigger = {
            trigger: nextPanel,
            start: "top bottom",
            end: "top top",
            scrub: 0.7,
          };
          const sweep = (
            key: string,
            fromVars: gsap.TweenVars,
            toVars: gsap.TweenVars,
          ) => {
            const el = root.querySelector<HTMLImageElement>(
              `[data-petal-bridge="${key}"]`,
            );
            if (!el) return;
            gsap.fromTo(
              el,
              { ...fromVars, opacity: 0 },
              {
                ...toVars,
                keyframes: [
                  { opacity: 0.78, duration: 0.32 },
                  { opacity: 0.65, duration: 0.38 },
                  { opacity: 0, duration: 0.3 },
                ],
                ease: "none",
                scrollTrigger: seamTrigger,
              },
            );
          };

          if (idx === 0) {
            sweep(
              "s1Left",
              { yPercent: 110, xPercent: -10, rotate: -26 },
              { yPercent: -135, xPercent: 18, rotate: 22 },
            );
            sweep(
              "s1Right",
              { yPercent: 130, xPercent: 8, rotate: 24 },
              { yPercent: -150, xPercent: -14, rotate: -28 },
            );
          } else if (idx === 1) {
            sweep(
              "s2Side",
              { yPercent: 115, xPercent: -18, rotate: -18 },
              { yPercent: -140, xPercent: 48, rotate: 26 },
            );
          } else if (idx === 2) {
            sweep(
              "s3Main",
              { yPercent: 120, xPercent: 12, rotate: 22 },
              { yPercent: -145, xPercent: -16, rotate: -18 },
            );
            sweep(
              "s3Small",
              { yPercent: 138, xPercent: 0, rotate: -24 },
              { yPercent: -130, xPercent: 22, rotate: 28 },
            );
          } else if (idx === 3) {
            sweep(
              "s4Blur",
              { yPercent: -115, xPercent: -12, rotate: -22 },
              { yPercent: 140, xPercent: 34, rotate: 20 },
            );
          } else if (idx === 4) {
            sweep(
              "s5Left",
              { yPercent: 125, xPercent: -12, rotate: -26 },
              { yPercent: -130, xPercent: 28, rotate: 18 },
            );
            sweep(
              "s5Right",
              { yPercent: 135, xPercent: 12, rotate: 24 },
              { yPercent: -138, xPercent: -26, rotate: -22 },
            );
          } else if (idx === 5) {
            sweep(
              "s6Main",
              { yPercent: -110, xPercent: 16, rotate: 18 },
              { yPercent: 70, xPercent: -30, rotate: -24 },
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
                  scrollToPanel(3);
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
              <span>滑动进入 · 现实与数据</span>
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

      {/* ==================== PANEL 02: REALITY & DATA (Warm Sand #f5f3e9, Borderless) ==================== */}
      <section
        id="reality"
        ref={(el) => {
          panelRefs.current[1] = el;
        }}
        aria-labelledby="reality-heading"
        className="serein-panel serein-panel-sheet bg-soft-sand z-[20]"
      >
        <div
          ref={(el) => {
            panelInnerRefs.current[1] = el;
          }}
          className="relative flex h-full w-full flex-col justify-between px-6 pt-24 pb-8 lg:px-12 md:pt-28 md:pb-10"
        >
          <div
            ref={(el) => {
              panelPreheatRefs.current[1] = el;
            }}
            className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center will-change-transform xl:px-6"
          >
            <RealityDataEditorialSpread isActive={activeChapter === 1} />
          </div>

          <div className="relative z-10 flex justify-center">
            <button
              type="button"
              onClick={() => scrollToPanel(2)}
              className="group inline-flex min-h-11 items-center gap-2.5 rounded-full bg-canvas-cream px-6 py-2.5 text-xs font-medium tracking-[0.14em] text-ink-black transition-opacity hover:opacity-80"
            >
              <span>所以，我们做了 Serein</span>
              <span
                aria-hidden="true"
                className="text-sm leading-none transition-transform duration-300 group-hover:translate-y-0.5"
              >
                ↓
              </span>
            </button>
          </div>
        </div>
        <div
          ref={(el) => {
            panelScrimRefs.current[1] = el;
          }}
          className="panel-scrim-sand"
        />
      </section>

      {/* ==================== PANELS 03-07: ALTERNATING CREAM/SAND BORDERLESS APPLE SPREADS ==================== */}
      {FEATURE_PANELS.map((card) => {
        const isLast = card.panelIndex === 6;
        // 03 cream, 04 sand, 05 cream, 06 sand, 07 cream
        const isSand = card.panelIndex % 2 === 1;
        const sheetBg = isSand ? "bg-soft-sand" : "bg-canvas-cream";
        const scrimClass = isSand ? "panel-scrim-sand" : "panel-scrim";
        const cueBg = isSand ? "bg-canvas-cream" : "bg-soft-sand";

        return (
          <section
            key={card.id}
            id={card.id}
            ref={(el) => {
              panelRefs.current[card.panelIndex] = el;
            }}
            aria-labelledby={`${card.id}-heading`}
            className={`serein-panel serein-panel-sheet ${sheetBg} ${card.zClass}`}
          >
            <div
              ref={(el) => {
                panelInnerRefs.current[card.panelIndex] = el;
              }}
              className="relative flex h-full w-full flex-col justify-between px-6 pt-24 pb-6 lg:px-12 md:pt-28 md:pb-8"
            >
              <div
                ref={(el) => {
                  panelPreheatRefs.current[card.panelIndex] = el;
                }}
                className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center will-change-transform xl:px-6"
              >
                {card.panelIndex === 2 ? <AboutEditorialSpread /> : null}
                {card.panelIndex === 3 ? (
                  <DailyEditorialSpread isActive={activeChapter === 3} />
                ) : null}
                {card.panelIndex === 4 ? <TrendsEditorialSpread /> : null}
                {card.panelIndex === 5 ? (
                  <CommunityEditorialSpread isActive={activeChapter === 5} />
                ) : null}
                {card.panelIndex === 6 ? (
                  <SkinEditorialSpread
                    isActive={activeChapter === 6}
                    onOpenProfile={openPreview}
                  />
                ) : null}
              </div>

              {isLast ? (
                <div className="relative z-10 mx-auto mt-4 flex w-full max-w-5xl flex-col items-center gap-4 xl:px-8">
                  <footer className="flex w-full flex-col items-start justify-between gap-4 border-t border-sandstone/70 pt-4 md:flex-row md:items-center">
                    <div className="flex flex-col gap-2 md:flex-row md:items-center md:gap-6">
                      <SereinLogo compact />
                      <p className="font-editorial-zh text-xs text-warm-gray">
                        {slogan}
                      </p>
                    </div>
                    <a
                      href="#top"
                      onClick={(e) => {
                        e.preventDefault();
                        scrollToPanel(0);
                      }}
                      className="inline-flex min-h-10 items-center text-xs text-warm-gray transition-colors hover:text-ink-black"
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
                    className={`group inline-flex min-h-10 items-center gap-2 rounded-full ${cueBg} px-5 py-2 text-xs font-medium tracking-[0.14em] text-ink-black transition-opacity hover:opacity-75`}
                  >
                    <span>{card.nextLabel}</span>
                    <span
                      aria-hidden="true"
                      className="transition-transform duration-300 group-hover:translate-y-0.5"
                    >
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
                className={scrimClass}
              />
            ) : null}
          </section>
        );
      })}

      {/* Choreographed cross-boundary orchid petal bridges across all 6 seams (01->07) */}
      <SereinPetalBridges />

      {/* Interactive right-side 6-chapter dot rail */}
      <nav
        aria-label="章节快速跳转"
        className="fixed top-1/2 right-4 z-[75] hidden -translate-y-1/2 flex-col items-end gap-2.5 md:flex lg:right-7"
      >
        <span
          aria-hidden="true"
          className="font-bodoni mb-1 text-[10px] tracking-[0.22em] text-home-muted/75"
        >
          {CHAPTER_RAIL_ITEMS[activeChapter]?.num ?? "01"} / 07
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
