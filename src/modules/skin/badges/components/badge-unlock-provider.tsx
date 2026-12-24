"use client";

import { AnimatePresence } from "motion/react";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { useCheckinSession } from "@/modules/daily";
import { useDailySkinLog } from "../../daily-log/components/daily-log-provider";
import { useRecordDraft } from "../../first-record/components/record-draft";
import { countFilledCells } from "../../first-record/lib/first-record";
import {
  DEMO_BADGES,
  DEMO_MONTH,
  DEMO_TODAY_DAY,
  DEMO_YEAR,
  computeCurrentStreak,
  type BadgeId,
  type SkinBadgeDef,
} from "../lib/badges";
import { BadgeCelebrationModal } from "./badge-medal-ui";

const STORAGE_KEY = "mikiee.unlockedBadges.v1";

function subscribeNoop() {
  return () => {};
}

function readRealTodayIso(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

function loadPersistedUnlocked(): Partial<Record<BadgeId, string>> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== "object") return {};
    return parsed as Partial<Record<BadgeId, string>>;
  } catch {
    return {};
  }
}

function savePersistedUnlocked(map: Partial<Record<BadgeId, string>>) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota errors silently
  }
}

export interface RealBadgeStats {
  hasRealData: boolean;
  monthDays: Set<number>;
  totalUniqueDays: number;
  streak: number;
  firstDate: string;
  hasHonestUncertain: boolean;
  todayIso: string;
  year: number;
  month: number;
  todayDay: number;
}

interface BadgeUnlockContextValue {
  unlockedMap: Partial<Record<BadgeId, string>>;
  realStats: RealBadgeStats;
  unlockBadge: (badgeId: BadgeId, options?: { celebrate?: boolean }) => void;
  celebrateBadge: (badge: SkinBadgeDef, date?: string) => void;
}

const BadgeUnlockContext = createContext<BadgeUnlockContextValue | null>(null);

interface CelebrationItem {
  badge: SkinBadgeDef;
  date: string;
}

export function BadgeUnlockProvider({ children }: { children: ReactNode }) {
  const { records: checkinRecords } = useCheckinSession();
  const { daysByDate } = useDailySkinLog();
  const { draft: firstRecordDraft } = useRecordDraft();

  const realTodayIso = useSyncExternalStore(
    subscribeNoop,
    readRealTodayIso,
    () =>
      `${DEMO_YEAR}-${String(DEMO_MONTH).padStart(2, "0")}-${String(DEMO_TODAY_DAY).padStart(2, "0")}`,
  );

  const [year, month, todayDay] = useMemo(() => {
    const [y, m, d] = realTodayIso.split("-").map(Number);
    return [y || DEMO_YEAR, m || DEMO_MONTH, d || DEMO_TODAY_DAY];
  }, [realTodayIso]);

  const realStats = useMemo<RealBadgeStats>(() => {
    const dateSet = new Set<string>();
    let hasHonestUncertain = false;

    for (const rec of checkinRecords) {
      dateSet.add(rec.localDate);
      if (rec.mood?.unclear || rec.mood?.declined) hasHonestUncertain = true;
      if (rec.exercise?.status === "unclear") hasHonestUncertain = true;
    }

    for (const [date, dayObj] of Object.entries(daysByDate)) {
      const stats = countFilledCells(dayObj.cells);
      if (stats.counted > 0 || stats.uncertain > 0 || dayObj.entries.length > 0) {
        dateSet.add(date);
      }
      if (stats.uncertain > 0) hasHonestUncertain = true;
    }

    const firstStats = countFilledCells(firstRecordDraft.cells);
    const hasFirstRecord = firstStats.counted > 0 || firstStats.uncertain > 0;
    if (firstStats.uncertain > 0) hasHonestUncertain = true;

    const monthPrefix = `${year}-${String(month).padStart(2, "0")}-`;
    const monthDays = new Set<number>();
    const sortedDates = [...dateSet].sort();
    for (const date of sortedDates) {
      if (date.startsWith(monthPrefix)) {
        const dayNum = Number(date.slice(8, 10));
        if (Number.isFinite(dayNum)) monthDays.add(dayNum);
      }
    }

    const streak = computeCurrentStreak(monthDays, todayDay);

    return {
      hasRealData: dateSet.size > 0 || hasFirstRecord,
      monthDays,
      totalUniqueDays: dateSet.size,
      streak,
      firstDate: sortedDates[0] ?? realTodayIso,
      hasHonestUncertain,
      todayIso: realTodayIso,
      year,
      month,
      todayDay,
    };
  }, [checkinRecords, daysByDate, firstRecordDraft.cells, year, month, todayDay, realTodayIso]);

  const [unlockedMap, setUnlockedMap] = useState<Partial<Record<BadgeId, string>>>({});
  const [storageLoaded, setStorageLoaded] = useState(false);
  const [queue, setQueue] = useState<CelebrationItem[]>([]);
  const hydratedRef = useRef(false);
  const unlockedRef = useRef(unlockedMap);

  // Safely load persisted badges after mount so SSR & initial hydration match identically.
  useEffect(() => {
    const persisted = loadPersistedUnlocked();
    if (Object.keys(persisted).length > 0) {
      unlockedRef.current = persisted;
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setUnlockedMap(persisted);
    }
    setStorageLoaded(true);
  }, []);

  useEffect(() => {
    unlockedRef.current = unlockedMap;
  }, [unlockedMap]);

  const grantBadges = useCallback(
    (entries: { id: BadgeId; date: string }[], celebrate: boolean) => {
      const current = unlockedRef.current;
      const fresh = entries.filter((entry) => !current[entry.id]);
      if (fresh.length === 0) return;

      const next: Partial<Record<BadgeId, string>> = { ...current };
      const celebrations: CelebrationItem[] = [];
      for (const entry of fresh) {
        next[entry.id] = entry.date;
        if (celebrate) {
          const def = DEMO_BADGES.find((b) => b.id === entry.id);
          if (def) celebrations.push({ badge: def, date: entry.date });
        }
      }

      // Check secret legend badge when >= 7 total unlocked
      if (!next["thirty-days-legend"] && Object.keys(next).length >= 7) {
        next["thirty-days-legend"] = realTodayIso;
        if (celebrate) {
          const legendDef = DEMO_BADGES.find((b) => b.id === "thirty-days-legend");
          if (legendDef) celebrations.push({ badge: legendDef, date: realTodayIso });
        }
      }

      unlockedRef.current = next;
      setUnlockedMap(next);
      savePersistedUnlocked(next);

      if (celebrations.length > 0) {
        setQueue((prev) => [...prev, ...celebrations]);
      }
    },
    [realTodayIso],
  );

  // Automatically watch real user records and unlock naturally on the spot.
  // First hydration silently records already-satisfied badges so returning users aren't spammed.
  useEffect(() => {
    if (!storageLoaded) return;
    const earned: { id: BadgeId; date: string }[] = [];
    if (realStats.hasRealData) {
      earned.push({ id: "first-glimpse", date: realStats.firstDate });
    }
    if (realStats.hasHonestUncertain) {
      earned.push({ id: "honest-mirror", date: realTodayIso });
    }
    if (realStats.streak >= 3) {
      earned.push({ id: "streak-3", date: realTodayIso });
    }
    if (realStats.streak >= 7) {
      earned.push({ id: "streak-7", date: realTodayIso });
    }
    if (realStats.totalUniqueDays >= 14) {
      earned.push({ id: "total-14", date: realTodayIso });
    }

    const shouldCelebrate = hydratedRef.current;
    hydratedRef.current = true;
    if (earned.length > 0) {
      grantBadges(earned, shouldCelebrate);
    }
  }, [storageLoaded, realStats, realTodayIso, grantBadges]);

  const unlockBadge = useCallback(
    (badgeId: BadgeId, options?: { celebrate?: boolean }) => {
      grantBadges([{ id: badgeId, date: realTodayIso }], options?.celebrate ?? true);
    },
    [grantBadges, realTodayIso],
  );

  const celebrateBadge = useCallback(
    (badge: SkinBadgeDef, date?: string) => {
      setQueue((prev) => [
        ...prev,
        { badge, date: date ?? unlockedRef.current[badge.id] ?? realTodayIso },
      ]);
    },
    [realTodayIso],
  );

  const activeCelebration = queue[0] ?? null;

  const value = useMemo<BadgeUnlockContextValue>(
    () => ({ unlockedMap, realStats, unlockBadge, celebrateBadge }),
    [unlockedMap, realStats, unlockBadge, celebrateBadge],
  );

  return (
    <BadgeUnlockContext.Provider value={value}>
      {children}
      {typeof document !== "undefined"
        ? createPortal(
            <AnimatePresence>
              {activeCelebration ? (
                <BadgeCelebrationModal
                  key={activeCelebration.badge.id}
                  badge={activeCelebration.badge}
                  unlockedDate={activeCelebration.date}
                  onClose={() => setQueue((prev) => prev.slice(1))}
                />
              ) : null}
            </AnimatePresence>,
            document.body,
          )
        : null}
    </BadgeUnlockContext.Provider>
  );
}

export function useBadgeUnlock(): BadgeUnlockContextValue {
  const ctx = useContext(BadgeUnlockContext);
  if (!ctx) {
    throw new Error("useBadgeUnlock must be used inside BadgeUnlockProvider");
  }
  return ctx;
}
