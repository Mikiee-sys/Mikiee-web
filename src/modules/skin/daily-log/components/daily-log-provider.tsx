"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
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

  const getDay = useCallback(
    (date: string): DailySkinDay => daysByDate[date] ?? emptyDailyDay(date),
    [daysByDate],
  );

  const updateDayCell = useCallback(
    (date: string, areaId: AreaId, lesionId: LesionId, next: CountCell) => {
      setDaysByDate((prev) => {
        const current = prev[date] ?? emptyDailyDay(date);
        return {
          ...prev,
          [date]: {
            ...current,
            cells: {
              ...current.cells,
              [areaId]: {
                ...current.cells[areaId],
                [lesionId]: next,
              },
            },
          },
        };
      });
    },
    [],
  );

  const replaceDayCells = useCallback((date: string, cells: CellMap) => {
    setDaysByDate((prev) => {
      const current = prev[date] ?? emptyDailyDay(date);
      return {
        ...prev,
        [date]: {
          ...current,
          cells: cloneCells(cells),
        },
      };
    });
  }, []);

  const addTimeEntry = useCallback(
    (date: string, draft: DailySurveyDraft): string => {
      const id = makeEntryId();
      const entry: DailyTimeEntry = { ...draft, id };
      setDaysByDate((prev) => {
        const current = prev[date] ?? emptyDailyDay(date);
        const entries = [...current.entries, entry].sort((a, b) =>
          a.time.localeCompare(b.time),
        );
        return {
          ...prev,
          [date]: {
            ...current,
            entries,
          },
        };
      });
      return id;
    },
    [],
  );

  const updateTimeEntry = useCallback(
    (date: string, entryId: string, draft: DailySurveyDraft) => {
      setDaysByDate((prev) => {
        const current = prev[date] ?? emptyDailyDay(date);
        const entries = current.entries
          .map((item) => (item.id === entryId ? { ...draft, id: entryId } : item))
          .sort((a, b) => a.time.localeCompare(b.time));
        return {
          ...prev,
          [date]: {
            ...current,
            entries,
          },
        };
      });
    },
    [],
  );

  const deleteTimeEntry = useCallback((date: string, entryId: string) => {
    setDaysByDate((prev) => {
      const current = prev[date];
      if (!current) return prev;
      return {
        ...prev,
        [date]: {
          ...current,
          entries: current.entries.filter((item) => item.id !== entryId),
        },
      };
    });
  }, []);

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
