"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import Image from "next/image";
import gsap from "gsap";

export interface LiquidScrollController {
  scrollTo: (target: number, options?: { immediate?: boolean }) => void;
}

let activeLenis: LiquidScrollController | null = null;

export function registerLiquidLenis(controller: LiquidScrollController | null) {
  activeLenis = controller;
}

// Route wave palette aligned with the Serein 6-chapter system
// (Uses CSS variables registered in src/app/globals.css)
interface WaveTheme {
  fill: string;
  isDark: boolean;
}

function getWaveThemeForPath(pathname: string): WaveTheme {
  const clean = pathname.split(/[?#]/)[0] || "/";
  if (clean === "/") {
    return { fill: "var(--canvas-cream)", isDark: false };
  }
  if (clean.startsWith("/daily-log") || clean.startsWith("/skin") || clean.startsWith("/first-record")) {
    return { fill: "var(--khaki-shadow)", isDark: false };
  }
  if (clean.startsWith("/daily") || clean.startsWith("/checkin")) {
    return { fill: "var(--soft-sand)", isDark: false };
  }
  if (clean.startsWith("/trends")) {
    return { fill: "var(--khaki-shadow)", isDark: false };
  }
  if (clean.startsWith("/community")) {
    return { fill: "var(--soft-sand)", isDark: false };
  }
  return { fill: "var(--soft-sand)", isDark: false };
}

const PATH_BOTTOM_HIDDEN = "M 0 100 V 100 Q 50 100 100 100 V 100 Z";
const PATH_TOP_FULL = "M 0 0 V 100 Q 50 100 100 100 V 0 Z";

interface LiquidTransitionContextValue {
  navigate: (href: string) => void;
  isTransitioning: boolean;
}

const LiquidTransitionContext = createContext<LiquidTransitionContextValue>({
  navigate: () => {},
  isTransitioning: false,
});

export function useLiquidNavigate() {
  return useContext(LiquidTransitionContext);
}

export function LiquidPageTransitionProvider({
  children,
}: {
  children: ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();

  const [waveTheme, setWaveTheme] = useState<WaveTheme>({
    fill: "var(--chapter-01)",
    isDark: false,
  });
  const [isTransitioning, setIsTransitioning] = useState(false);

  const overlayRef = useRef<HTMLDivElement | null>(null);
  const fadeBackdropRef = useRef<HTMLDivElement | null>(null);
  const wavePathRef = useRef<SVGPathElement | null>(null);
  const emblemRef = useRef<HTMLDivElement | null>(null);
  const rippleOuterRef = useRef<SVGCircleElement | null>(null);
  const rippleInnerRef = useRef<SVGCircleElement | null>(null);
  const petalRefs = useRef<Array<HTMLImageElement | null>>([]);

  const isTransitioningRef = useRef(false);
  const waitingForPathRef = useRef<string | null>(null);
  const safetyTimerRef = useRef<number | null>(null);
  const currentPathnameRef = useRef(pathname);

  useEffect(() => {
    currentPathnameRef.current = pathname;
  }, [pathname]);

  const runRecede = useCallback(() => {
    const wavePath = wavePathRef.current;
    const emblem = emblemRef.current;
    const petals = petalRefs.current.filter(
      (el): el is HTMLImageElement => el !== null,
    );
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (safetyTimerRef.current !== null) {
      window.clearTimeout(safetyTimerRef.current);
      safetyTimerRef.current = null;
    }

    const finish = () => {
      if (wavePath) wavePath.setAttribute("d", PATH_BOTTOM_HIDDEN);
      if (overlayRef.current) {
        gsap.set(overlayRef.current, { pointerEvents: "none" });
      }
      if (fadeBackdropRef.current) {
        gsap.set(fadeBackdropRef.current, { opacity: 0 });
      }
      if (petals.length > 0) {
        gsap.set(petals, { opacity: 0, y: "110vh" });
      }
      isTransitioningRef.current = false;
      waitingForPathRef.current = null;
      setIsTransitioning(false);
    };

    const mainEl = document.querySelector<HTMLElement>("main");

    if (prefersReduced) {
      const tl = gsap.timeline({ onComplete: finish });
      if (fadeBackdropRef.current) {
        tl.to(fadeBackdropRef.current, {
          opacity: 0,
          duration: 0.18,
          ease: "power1.out",
        });
      }
      if (mainEl) {
        tl.fromTo(
          mainEl,
          { opacity: 0 },
          {
            opacity: 1,
            duration: 0.18,
            ease: "power1.out",
            onComplete: () => {
              gsap.set(mainEl, { clearProps: "opacity" });
            },
          },
          0,
        );
      }
      return;
    }

    // Switch seamlessly to top-anchored full-screen equivalent (zero visual jump)
    if (wavePath) {
      wavePath.setAttribute("d", PATH_TOP_FULL);
    }

    const tl = gsap.timeline({ onComplete: finish });

    // Quickly fade out center dewdrop emblem
    if (emblem) {
      tl.to(emblem, { opacity: 0, duration: 0.15, ease: "power2.out" }, 0);
    }

    // Phase 3: Wave recede (0.42s total) — numeric proxy guarantees smooth curve in all browsers
    if (wavePath) {
      const recedeState = { side: 100, ctrl: 100 };
      const applyTopWave = () => {
        wavePath.setAttribute(
          "d",
          `M 0 0 V ${recedeState.side.toFixed(2)} Q 50 ${recedeState.ctrl.toFixed(2)} 100 ${recedeState.side.toFixed(2)} V 0 Z`,
        );
      };
      tl.to(
        recedeState,
        {
          side: 45,
          ctrl: 88,
          duration: 0.21,
          ease: "power2.in",
          onUpdate: applyTopWave,
        },
        0,
      ).to(
        recedeState,
        {
          side: 0,
          ctrl: 0,
          duration: 0.21,
          ease: "power2.out",
          onUpdate: applyTopWave,
        },
        0.21,
      );
    }

    // Reveal incoming <main> smoothly in sync with the receding wave
    if (mainEl) {
      tl.fromTo(
        mainEl,
        { y: 22, opacity: 0, filter: "blur(4px)" },
        {
          y: 0,
          opacity: 1,
          filter: "blur(0px)",
          duration: 0.45,
          ease: "power3.out",
          onComplete: () => {
            gsap.set(mainEl, { clearProps: "filter,transform,opacity" });
          },
        },
        0.04,
      );
    }
  }, []);

  // Trigger recede once Next.js confirms the new route has mounted
  useEffect(() => {
    if (!waitingForPathRef.current) return;
    if (pathname === waitingForPathRef.current) {
      waitingForPathRef.current = null;
      window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
      const raf = window.requestAnimationFrame(() => {
        window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
        runRecede();
      });
      return () => window.cancelAnimationFrame(raf);
    }
  }, [pathname, runRecede]);

  const navigate = useCallback(
    (href: string) => {
      if (isTransitioningRef.current) return;

      const url = new URL(href, window.location.origin);
      if (url.origin !== window.location.origin) {
        window.location.href = href;
        return;
      }

      const targetPath = url.pathname;
      const targetFull = `${url.pathname}${url.search}${url.hash}`;

      // Same page -> let native/Lenis handle without wave overlay
      if (targetPath === currentPathnameRef.current) {
        if (url.hash) {
          const anchor = document.querySelector(url.hash);
          anchor?.scrollIntoView({ behavior: "smooth" });
        }
        return;
      }

      isTransitioningRef.current = true;
      setIsTransitioning(true);

      const theme = getWaveThemeForPath(targetPath);
      setWaveTheme(theme);

      const wavePath = wavePathRef.current;
      const emblem = emblemRef.current;
      const rippleOuter = rippleOuterRef.current;
      const rippleInner = rippleInnerRef.current;
      const petals = petalRefs.current.filter(
        (el): el is HTMLImageElement => el !== null,
      );
      const prefersReduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;

      const performRouteSwitch = () => {
        waitingForPathRef.current = targetPath;
        if (activeLenis) {
          activeLenis.scrollTo(0, { immediate: true });
        }
        window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
        router.push(targetFull);

        // Safety fallback so overlay can never get stuck if route is instant/cached or slow
        if (safetyTimerRef.current !== null) {
          window.clearTimeout(safetyTimerRef.current);
        }
        safetyTimerRef.current = window.setTimeout(() => {
          if (isTransitioningRef.current) {
            waitingForPathRef.current = null;
            runRecede();
          }
        }, 480);
      };

      if (prefersReduced) {
        if (fadeBackdropRef.current) {
          gsap.fromTo(
            fadeBackdropRef.current,
            { opacity: 0 },
            {
              opacity: 1,
              duration: 0.18,
              ease: "power1.out",
              onComplete: performRouteSwitch,
            },
          );
        } else {
          performRouteSwitch();
        }
        return;
      }

      // Apply fill color imperatively immediately so wave never waits for React re-render
      if (wavePath) {
        wavePath.style.fill = theme.fill;
        wavePath.setAttribute("fill", theme.fill);
        wavePath.setAttribute("d", PATH_BOTTOM_HIDDEN);
      }
      if (fadeBackdropRef.current) {
        fadeBackdropRef.current.style.backgroundColor = theme.fill;
      }
      if (emblem) {
        gsap.set(emblem, { opacity: 0, scale: 0.88 });
      }
      if (rippleOuter) {
        gsap.set(rippleOuter, {
          scale: 0.7,
          opacity: 0,
          transformOrigin: "center center",
        });
      }
      if (rippleInner) {
        gsap.set(rippleInner, {
          scale: 0.7,
          opacity: 0,
          transformOrigin: "center center",
        });
      }
      if (petals.length > 0) {
        gsap.set(petals, {
          y: "110vh",
          rotate: -18,
          opacity: 0.86,
        });
      }

      const tl = gsap.timeline({
        onComplete: performRouteSwitch,
      });

      // Phase 1: Organic liquid wave rise (0.42s total) — numeric proxy guarantees smooth curve
      if (wavePath) {
        const riseState = { side: 100, ctrl: 100 };
        const applyBottomWave = () => {
          wavePath.setAttribute(
            "d",
            `M 0 100 V ${riseState.side.toFixed(2)} Q 50 ${riseState.ctrl.toFixed(2)} 100 ${riseState.side.toFixed(2)} V 100 Z`,
          );
        };
        tl.to(
          riseState,
          {
            side: 55,
            ctrl: 8,
            duration: 0.21,
            ease: "power2.in",
            onUpdate: applyBottomWave,
          },
          0,
        ).to(
          riseState,
          {
            side: 0,
            ctrl: 0,
            duration: 0.21,
            ease: "power2.out",
            onUpdate: applyBottomWave,
          },
          0.21,
        );
      }

      // Riding orchid petals sweep diagonally upward with the crest
      petals.forEach((petal, idx) => {
        tl.to(
          petal,
          {
            y: "-20vh",
            x: idx === 0 ? "6vw" : idx === 1 ? "-5vw" : "4vw",
            rotate: 22 + idx * 6,
            duration: 0.44,
            ease: "power2.inOut",
          },
          idx * 0.035,
        );
      });

      // Center minimal Serein dewdrop emblem + ripple burst as curtain fills screen
      if (emblem) {
        tl.to(
          emblem,
          {
            opacity: 0.65,
            scale: 1,
            duration: 0.16,
            ease: "power2.out",
          },
          0.24,
        );
      }
      if (rippleOuter) {
        tl.fromTo(
          rippleOuter,
          { scale: 0.7, opacity: 0.5 },
          { scale: 1.4, opacity: 0, duration: 0.34, ease: "power2.out" },
          0.24,
        );
      }
      if (rippleInner) {
        tl.fromTo(
          rippleInner,
          { scale: 0.7, opacity: 0.42 },
          { scale: 1.25, opacity: 0, duration: 0.3, ease: "power2.out" },
          0.28,
        );
      }
    },
    [router, runRecede],
  );

  // Global capture-phase interception for all internal route links
  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return;
      }

      const target = event.target as Element | null;
      const anchor = target?.closest("a[href]") as HTMLAnchorElement | null;
      if (!anchor) return;
      if (anchor.hasAttribute("download")) return;
      if (anchor.hasAttribute("data-no-liquid-transition")) return;
      const targetAttr = anchor.getAttribute("target");
      if (targetAttr && targetAttr !== "_self") return;

      const rawHref = anchor.getAttribute("href");
      if (!rawHref) return;
      if (
        rawHref.startsWith("#") ||
        rawHref.startsWith("mailto:") ||
        rawHref.startsWith("tel:") ||
        rawHref.startsWith("javascript:")
      ) {
        return;
      }

      let resolved: URL;
      try {
        resolved = new URL(anchor.href, window.location.origin);
      } catch {
        return;
      }

      if (resolved.origin !== window.location.origin) return;
      if (resolved.pathname === currentPathnameRef.current) return;

      event.preventDefault();
      event.stopPropagation();
      navigate(`${resolved.pathname}${resolved.search}${resolved.hash}`);
    };

    document.addEventListener("click", handleClick, true);
    return () => {
      document.removeEventListener("click", handleClick, true);
      if (safetyTimerRef.current !== null) {
        window.clearTimeout(safetyTimerRef.current);
      }
    };
  }, [navigate]);

  const emblemStroke = waveTheme.isDark
    ? "var(--bg-linen)"
    : "var(--ink-primary)";

  return (
    <LiquidTransitionContext.Provider value={{ navigate, isTransitioning }}>
      {children}

      {/* Global Liquid Wave & Petal Sweep Overlay */}
      <div
        ref={overlayRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[9999] overflow-hidden"
      >
        {/* Reduced-motion pure opacity fade backdrop */}
        <div
          ref={fadeBackdropRef}
          style={{ backgroundColor: waveTheme.fill, opacity: 0 }}
          className="absolute inset-0"
        />

        {/* Layer 1: Liquid wave SVG */}
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="h-full w-full"
        >
          <path
            ref={wavePathRef}
            id="wave-path"
            fill={waveTheme.fill}
            d={PATH_BOTTOM_HIDDEN}
          />
        </svg>

        {/* Layer 2: Center minimal Serein dewdrop & dual ripple rings */}
        <div
          ref={emblemRef}
          style={{ opacity: 0 }}
          className="absolute inset-0 flex items-center justify-center"
        >
          <svg viewBox="0 0 120 120" fill="none" className="h-28 w-28">
            <circle
              ref={rippleOuterRef}
              cx="60"
              cy="60"
              r="34"
              stroke={emblemStroke}
              strokeWidth="0.9"
            />
            <circle
              ref={rippleInnerRef}
              cx="60"
              cy="60"
              r="24"
              stroke={emblemStroke}
              strokeWidth="0.9"
            />
            <path
              d="M60 40 C60 40 46 58 46 67 C46 74.8 52.3 81 60 81 C67.7 81 74 74.8 74 67 C74 58 60 40 60 40 Z"
              stroke={emblemStroke}
              strokeWidth="1.25"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        {/* Layer 3: 3 lightweight riding orchid petals */}
        <Image
          ref={(el) => {
            petalRefs.current[0] = el;
          }}
          src="/textures/home/orchid-petal-main.webp"
          alt=""
          width={240}
          height={224}
          className="absolute top-0 left-[14%] w-32 opacity-0 select-none sm:w-40"
        />
        <Image
          ref={(el) => {
            petalRefs.current[1] = el;
          }}
          src="/textures/home/orchid-petal-small.webp"
          alt=""
          width={180}
          height={202}
          className="absolute top-0 right-[18%] w-24 opacity-0 select-none sm:w-32"
        />
        <Image
          ref={(el) => {
            petalRefs.current[2] = el;
          }}
          src="/textures/home/orchid-petal-side.webp"
          alt=""
          width={110}
          height={240}
          className="absolute top-0 left-[54%] w-16 opacity-0 select-none sm:w-20"
        />
      </div>
    </LiquidTransitionContext.Provider>
  );
}
