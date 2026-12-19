"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  readAllDailySkinLogs,
  subscribeLocalDbChange,
  writeDailySkinLog,
} from "@/shared/lib/local-db";
import {
  cloneCells,
  type AreaId,
  type CellMap,
  type CountCell,
  type LesionId,
} from "../../first-record/lib/first-record";
import {
  emptyDailyDay,
  type DailySkinDay,
  type DailySurveyDraft,
  type DailyTimeEntry,
} from "../lib/daily-log";

type DailySkinLogContextValue = {
  daysByDate: Record<string, DailySkinDay>;
  getDay: (date: string) => DailySkinDay;
  updateDayCell: (
    date: string,
    areaId: AreaId,
    lesionId: LesionId,
    next: CountCell,
  ) => void;
  replaceDayCells: (date: string, cells: CellMap) => void;
  addTimeEntry: (date: string, draft: DailySurveyDraft) => string;
  updateTimeEntry: (
    date: string,
    entryId: string,
    draft: DailySurveyDraft,
  ) => void;
  deleteTimeEntry: (date: string, entryId: string) => void;
};

const DailySkinLogContext = createContext<DailySkinLogContextValue | null>(null);

function makeEntryId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return `skin-entry-${crypto.randomUUID()}`;
  }
  return `skin-entry-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function DailySkinLogProvider({ children }: { children: ReactNode }) {
  const [daysByDate, setDaysByDate] = useState<Record<string, DailySkinDay>>({});
  const isHydratedRef = useRef(false);

  useEffect(() => {
    let active = true;
    const hydrate = async () => {
      try {
        const rows = await readAllDailySkinLogs<DailySkinDay>();
        if (!active) return;
        const map: Record<string, DailySkinDay> = {};
        for (const row of rows) {
          if (row.payload) {
            map[row.localDate] = row.payload;
          }
        }
        setDaysByDate(map);
      } finally {
        if (active) isHydratedRef.current = true;
      }
    };
    void hydrate();
    const unsubscribe = subscribeLocalDbChange(() => {
      void hydrate();
    });
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  const persistDay = useCallback((date: string, nextDay: DailySkinDay) => {
    if (!isHydratedRef.current) return;
    void writeDailySkinLog<DailySkinDay>(date, nextDay);
  }, []);

  const getDay = useCallback(
    (date: string): DailySkinDay => daysByDate[date] ?? emptyDailyDay(date),
    [daysByDate],
  );

  const updateDayCell = useCallback(
    (date: string, areaId: AreaId, lesionId: LesionId, next: CountCell) => {
      setDaysByDate((prev) => {
        const current = prev[date] ?? emptyDailyDay(date);
        const nextDay: DailySkinDay = {
          ...current,
          cells: {
            ...current.cells,
            [areaId]: {
              ...current.cells[areaId],
              [lesionId]: next,
            },
          },
        };
        persistDay(date, nextDay);
        return {
          ...prev,
          [date]: nextDay,
        };
      });
    },
    [persistDay],
  );

  const replaceDayCells = useCallback(
    (date: string, cells: CellMap) => {
      setDaysByDate((prev) => {
        const current = prev[date] ?? emptyDailyDay(date);
        const nextDay: DailySkinDay = {
          ...current,
          cells: cloneCells(cells),
        };
        persistDay(date, nextDay);
        return {
          ...prev,
          [date]: nextDay,
        };
      });
    },
    [persistDay],
  );

  const addTimeEntry = useCallback(
    (date: string, draft: DailySurveyDraft): string => {
      const id = makeEntryId();
      const entry: DailyTimeEntry = { ...draft, id };
      setDaysByDate((prev) => {
        const current = prev[date] ?? emptyDailyDay(date);
        const entries = [...current.entries, entry].sort((a, b) =>
          a.time.localeCompare(b.time),
        );
        const nextDay: DailySkinDay = {
          ...current,
          entries,
        };
        persistDay(date, nextDay);
        return {
          ...prev,
          [date]: nextDay,
        };
      });
      return id;
    },
    [persistDay],
  );

  const updateTimeEntry = useCallback(
    (date: string, entryId: string, draft: DailySurveyDraft) => {
      setDaysByDate((prev) => {
        const current = prev[date] ?? emptyDailyDay(date);
        const entries = current.entries
          .map((item) => (item.id === entryId ? { ...draft, id: entryId } : item))
          .sort((a, b) => a.time.localeCompare(b.time));
        const nextDay: DailySkinDay = {
          ...current,
          entries,
        };
        persistDay(date, nextDay);
        return {
          ...prev,
          [date]: nextDay,
        };
      });
    },
    [persistDay],
  );

  const deleteTimeEntry = useCallback(
    (date: string, entryId: string) => {
      setDaysByDate((prev) => {
        const current = prev[date];
        if (!current) return prev;
        const nextDay: DailySkinDay = {
          ...current,
          entries: current.entries.filter((item) => item.id !== entryId),
        };
        persistDay(date, nextDay);
        return {
          ...prev,
          [date]: nextDay,
        };
      });
    },
    [persistDay],
  );

  const value = useMemo<DailySkinLogContextValue>(
    () => ({
      daysByDate,
      getDay,
      updateDayCell,
      replaceDayCells,
      addTimeEntry,
      updateTimeEntry,
      deleteTimeEntry,
    }),
    [
      daysByDate,
      getDay,
      updateDayCell,
      replaceDayCells,
      addTimeEntry,
      updateTimeEntry,
      deleteTimeEntry,
    ],
  );

  return (
    <DailySkinLogContext.Provider value={value}>
      {children}
    </DailySkinLogContext.Provider>
  );
}

export function useDailySkinLog() {
  const ctx = useContext(DailySkinLogContext);
  if (!ctx) {
    throw new Error("useDailySkinLog must render inside DailySkinLogProvider");
  }
  return ctx;
}
