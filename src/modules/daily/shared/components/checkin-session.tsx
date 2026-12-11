"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import type { CheckinRecord } from "../lib/types";

type CheckinSessionValue = {
  records: CheckinRecord[];
  findRecord: (localDate: string) => CheckinRecord | null;
  saveRecord: (record: CheckinRecord) => void;
};

interface MemoryStore {
  records: CheckinRecord[];
  listeners: Set<() => void>;
}

const EMPTY_RECORDS: CheckinRecord[] = [];

function getMemoryStore(): MemoryStore {
  const host = globalThis as typeof globalThis & {
    __mikieeCheckinStore?: MemoryStore;
  };
  if (!host.__mikieeCheckinStore) {
    host.__mikieeCheckinStore = {
      records: [],
      listeners: new Set(),
    };
  }
  return host.__mikieeCheckinStore;
}

function subscribeStore(listener: () => void): () => void {
  const store = getMemoryStore();
  store.listeners.add(listener);
  return () => {
    store.listeners.delete(listener);
  };
}

function getSnapshot(): CheckinRecord[] {
  return getMemoryStore().records;
}

function getServerSnapshot(): CheckinRecord[] {
  return EMPTY_RECORDS;
}

const CheckinSessionContext = createContext<CheckinSessionValue | null>(null);

export function CheckinSessionProvider({ children }: { children: ReactNode }) {
  const records = useSyncExternalStore(
    subscribeStore,
    getSnapshot,
    getServerSnapshot,
  );

  const findRecord = useCallback(
    (localDate: string) =>
      records.find((record) => record.localDate === localDate) ?? null,
    [records],
  );

  const saveRecord = useCallback((record: CheckinRecord) => {
    const store = getMemoryStore();
    const next = store.records.filter((item) => item.localDate !== record.localDate);
    next.push(record);
    next.sort((a, b) => a.localDate.localeCompare(b.localDate));
    store.records = next;
    store.listeners.forEach((listener) => listener());
  }, []);

  const value = useMemo(
    () => ({ records, findRecord, saveRecord }),
    [records, findRecord, saveRecord],
  );

  return (
    <CheckinSessionContext.Provider value={value}>
      {children}
    </CheckinSessionContext.Provider>
  );
}

export function useCheckinSession() {
  const value = useContext(CheckinSessionContext);
  if (!value) {
    throw new Error("useCheckinSession must render inside CheckinSessionProvider");
  }
  return value;
}
