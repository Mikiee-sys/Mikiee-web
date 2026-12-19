"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from "react";
import {
  deleteSkinPhoto,
  readAllSkinPhotos,
  readFirstRecord,
  subscribeLocalDbChange,
  writeFirstRecord,
  writeSkinPhoto,
} from "@/shared/lib/local-db";
import { compressAndStripPhoto } from "@/shared/lib/local-photo";
import {
  countFilledCells,
  emptyCells,
  type AreaId,
  type CellMap,
} from "../lib/first-record";

export type LocalPhoto = { id: string; file: File; url: string };

export type RecordDraft = {
  cells: CellMap;
  photos: LocalPhoto[];
  view: "edit" | "summary";
  areaId: AreaId;
};

interface PersistedFirstRecord {
  cells: CellMap;
  view: "edit" | "summary";
  areaId: AreaId;
}

type RecordDraftContextValue = {
  draft: RecordDraft;
  setDraft: Dispatch<SetStateAction<RecordDraft>>;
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

function hasAnyRecordedCell(cells: CellMap): boolean {
  const stats = countFilledCells(cells);
  return stats.counted > 0 || stats.uncertain > 0;
}

export function RecordDraftProvider({ children }: { children: ReactNode }) {
  const [draft, setDraft] = useState<RecordDraft>(emptyDraft);
  const isHydratedRef = useRef(false);
  const skipNextWriteRef = useRef(false);
  const persistedPhotoIdsRef = useRef<Set<string>>(new Set());
  const objectUrlsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    let active = true;
    const urls = objectUrlsRef.current;

    const hydrate = async (includePhotos: boolean) => {
      try {
        const stored = await readFirstRecord<PersistedFirstRecord>();
        const storedPhotos = includePhotos ? await readAllSkinPhotos() : null;
        if (!active) return;

        if (stored?.payload?.cells) {
          skipNextWriteRef.current = true;
          setDraft((prev) => ({
            ...prev,
            cells: stored.payload.cells,
            view: stored.payload.view === "summary" ? "summary" : "edit",
            areaId: stored.payload.areaId ?? "forehead",
          }));
        }

        if (storedPhotos && storedPhotos.length > 0) {
          const restoredPhotos: LocalPhoto[] = storedPhotos.map((item) => {
            const url = URL.createObjectURL(item.blob);
            urls.add(url);
            persistedPhotoIdsRef.current.add(item.id);
            const ext = item.mimeType === "image/webp" ? "webp" : "jpg";
            const file = new File([item.blob], `${item.id}.${ext}`, {
              type: item.mimeType,
            });
            return { id: item.id, file, url };
          });
          setDraft((prev) => {
            if (prev.photos.length > 0) {
              restoredPhotos.forEach((p) => {
                URL.revokeObjectURL(p.url);
                urls.delete(p.url);
              });
              return prev;
            }
            return { ...prev, photos: restoredPhotos };
          });
        }
      } finally {
        if (active) isHydratedRef.current = true;
      }
    };

    void hydrate(true);
    const unsubscribe = subscribeLocalDbChange(() => {
      void hydrate(false);
    });

    return () => {
      active = false;
      unsubscribe();
      urls.forEach((url) => URL.revokeObjectURL(url));
      urls.clear();
    };
  }, []);

  useEffect(() => {
    if (!isHydratedRef.current) return;
    if (skipNextWriteRef.current) {
      skipNextWriteRef.current = false;
      return;
    }
    if (!hasAnyRecordedCell(draft.cells) && draft.view === "edit") return;
    void writeFirstRecord<PersistedFirstRecord>({
      cells: draft.cells,
      view: draft.view,
      areaId: draft.areaId,
    });
  }, [draft.cells, draft.view, draft.areaId]);

  useEffect(() => {
    if (!isHydratedRef.current) return;
    const currentIds = new Set(draft.photos.map((photo) => photo.id));

    for (const photo of draft.photos) {
      if (!persistedPhotoIdsRef.current.has(photo.id)) {
        persistedPhotoIdsRef.current.add(photo.id);
        void (async () => {
          const processed = await compressAndStripPhoto(photo.file);
          await writeSkinPhoto({
            id: photo.id,
            blob: processed.blob,
            mimeType: processed.mimeType,
            size: processed.size,
            createdAt: Date.now(),
          });
        })();
      }
    }

    for (const existingId of [...persistedPhotoIdsRef.current]) {
      if (!currentIds.has(existingId)) {
        persistedPhotoIdsRef.current.delete(existingId);
        void deleteSkinPhoto(existingId);
      }
    }
  }, [draft.photos]);

  const value = useMemo(() => ({ draft, setDraft }), [draft]);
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
