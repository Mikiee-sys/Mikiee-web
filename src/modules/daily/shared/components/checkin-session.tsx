"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  readAllDailyCheckins,
  subscribeLocalDbChange,
  writeDailyCheckin,
} from "@/shared/lib/local-db";
import type { CheckinRecord } from "../lib/types";

type CheckinSessionValue = {
  records: CheckinRecord[];
  findRecord: (localDate: string) => CheckinRecord | null;
  saveRecord: (record: CheckinRecord) => void;
};

interface MemoryStore {
  records: CheckinRecord[];
  listeners: Set<() => void>;
  hydratePromise: Promise<void> | null;
  dbSubscribed: boolean;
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
      hydratePromise: null,
      dbSubscribed: false,
    };
  }
  return host.__mikieeCheckinStore;
}

function replaceStoreRecords(nextRecords: CheckinRecord[]): void {
  const store = getMemoryStore();
  const sorted = [...nextRecords].sort((a, b) =>
    a.localDate.localeCompare(b.localDate),
  );
  store.records = sorted;
  store.listeners.forEach((listener) => listener());
}

async function hydrateCheckinsFromDb(): Promise<void> {
  const rows = await readAllDailyCheckins<CheckinRecord>();
  const records = rows
    .map((row) => row.payload)
    .filter((item): item is CheckinRecord => Boolean(item?.localDate));
  replaceStoreRecords(records);
}

function ensureHydrated(): void {
  const store = getMemoryStore();
  if (!store.dbSubscribed) {
    store.dbSubscribed = true;
    subscribeLocalDbChange(() => {
      void hydrateCheckinsFromDb();
    });
  }
  if (!store.hydratePromise) {
    store.hydratePromise = hydrateCheckinsFromDb().catch(() => {
      store.hydratePromise = null;
    });
  }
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
  useEffect(() => {
    ensureHydrated();
  }, []);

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
    const next = store.records.filter(
      (item) => item.localDate !== record.localDate,
    );
    next.push(record);
    replaceStoreRecords(next);
    void writeDailyCheckin<CheckinRecord>(record.localDate, record);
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
    throw new Error(
      "useCheckinSession must render inside CheckinSessionProvider",
    );
  }
  return value;
}
