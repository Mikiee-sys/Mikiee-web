"use client";

import {
  createContext,
  useContext,
  useMemo,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from "react";
import {
  emptyCells,
  type AreaId,
  type CellMap,
} from "../lib/first-record";
import type { DailySkinEntry } from "../../daily-log/lib/daily-log";
import {
  INITIAL_SKINCARE_EVENTS,
  type SkincareChangeEvent,
} from "../../overview/lib/observation-data";

export type LocalPhoto = { id: string; file: File; url: string };

export type RecordDraft = {
  cells: CellMap;
  photos: LocalPhoto[];
  view: "edit" | "summary";
  areaId: AreaId;
};

type RecordDraftContextValue = {
  draft: RecordDraft;
  setDraft: Dispatch<SetStateAction<RecordDraft>>;
  entriesByDate: Record<string, DailySkinEntry[]>;
  setEntriesByDate: Dispatch<SetStateAction<Record<string, DailySkinEntry[]>>>;
  routineEvents: SkincareChangeEvent[];
  addRoutineEvent: (event: Omit<SkincareChangeEvent, "id" | "shortDate">) => void;
};

const RecordDraftContext = createContext<RecordDraftContextValue | null>(null);

function emptyDraft(): RecordDraft {
  return {
    cells: emptyCells(),
    photos: [],
    view: "edit",
    areaId: "forehead",
  };
}

export function RecordDraftProvider({ children }: { children: ReactNode }) {
  const [draft, setDraft] = useState<RecordDraft>(emptyDraft);
  const [entriesByDate, setEntriesByDate] = useState<
    Record<string, DailySkinEntry[]>
  >({});
  const [routineEvents, setRoutineEvents] = useState<SkincareChangeEvent[]>(
    INITIAL_SKINCARE_EVENTS,
  );

  const addRoutineEvent = (
    event: Omit<SkincareChangeEvent, "id" | "shortDate">,
  ) => {
    const [, m, d] = event.date.split("-");
    const shortDate = m && d ? `${m}/${d}` : event.date;
    setRoutineEvents((prev) => [
      ...prev,
      {
        ...event,
        id: `evt-${Date.now()}`,
        shortDate,
      },
    ]);
  };

  const value = useMemo(
    () => ({
      draft,
      setDraft,
      entriesByDate,
      setEntriesByDate,
      routineEvents,
      addRoutineEvent,
    }),
    [draft, entriesByDate, routineEvents],
  );
  return (
    <RecordDraftContext.Provider value={value}>
      {children}
    </RecordDraftContext.Provider>
  );
}

export function useRecordDraft() {
  const value = useContext(RecordDraftContext);
  if (!value) {
    throw new Error("useRecordDraft must render inside RecordDraftProvider");
  }
  return value;
}
