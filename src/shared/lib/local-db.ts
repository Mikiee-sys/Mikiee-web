import Dexie, { type Table } from "dexie";

export const LOCAL_DB_NAME = "serein-local-db";
export const LOCAL_DB_BACKUP_APP = "serein-local-db";
export const LOCAL_DB_SCHEMA_VERSION = 1;
export const SINGLETON_KEY = "current";

export interface SingletonRecord<T = unknown> {
  key: string;
  payload: T;
  updatedAt: number;
}

export interface DatedRecord<T = unknown> {
  localDate: string;
  payload: T;
  updatedAt: number;
}

export interface SkinPhotoRecord {
  id: string;
  blob: Blob;
  mimeType: string;
  size: number;
  createdAt: number;
}

export interface LocalDbBackupEnvelope {
  app: typeof LOCAL_DB_BACKUP_APP;
  schemaVersion: number;
  exportedAt: string;
  data: {
    skinProfile: SingletonRecord | null;
    firstRecord: SingletonRecord | null;
    dailySkinLogs: DatedRecord[];
    dailyCheckins: DatedRecord[];
  };
}

export type BackupValidationResult =
  | { ok: true; envelope: LocalDbBackupEnvelope }
  | { ok: false; error: string };

export interface ImportBackupSummary {
  profileUpdated: boolean;
  firstRecordUpdated: boolean;
  skinDaysAdded: number;
  skinDaysUpdated: number;
  skinDaysSkipped: number;
  checkinsAdded: number;
  checkinsUpdated: number;
  checkinsSkipped: number;
}

export type ImportBackupResult =
  | { ok: true; summary: ImportBackupSummary }
  | { ok: false; error: string };

class SereinLocalDatabase extends Dexie {
  skinProfile!: Table<SingletonRecord, string>;
  firstRecord!: Table<SingletonRecord, string>;
  dailySkinLogs!: Table<DatedRecord, string>;
  dailyCheckins!: Table<DatedRecord, string>;
  skinPhotos!: Table<SkinPhotoRecord, string>;

  constructor() {
    super(LOCAL_DB_NAME);
    this.version(1).stores({
      skinProfile: "key, updatedAt",
      firstRecord: "key, updatedAt",
      dailySkinLogs: "localDate, updatedAt",
      dailyCheckins: "localDate, updatedAt",
      skinPhotos: "id, createdAt",
    });
  }
}

let dbInstance: SereinLocalDatabase | null = null;
let persistRequested = false;
const changeListeners = new Set<() => void>();

function isBrowserIndexedDbAvailable(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof indexedDB !== "undefined" &&
    indexedDB !== null
  );
}

function getDb(): SereinLocalDatabase | null {
  if (!isBrowserIndexedDbAvailable()) return null;
  if (!dbInstance) {
    dbInstance = new SereinLocalDatabase();
    if (!persistRequested) {
      persistRequested = true;
      void navigator.storage?.persist?.().catch(() => {
        // 浏览器不支持或未授权持久化存储时静默降级，不打断使用。
      });
    }
  }
  return dbInstance;
}

export function subscribeLocalDbChange(listener: () => void): () => void {
  changeListeners.add(listener);
  return () => {
    changeListeners.delete(listener);
  };
}

export function notifyLocalDbChange(): void {
  changeListeners.forEach((listener) => {
    listener();
  });
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isValidIsoDate(value: unknown): value is string {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);
}

function isValidTimestamp(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0;
}

function isValidSingletonRecord(value: unknown): value is SingletonRecord {
  if (!isPlainObject(value)) return false;
  return (
    typeof value.key === "string" &&
    value.key.length > 0 &&
    "payload" in value &&
    isValidTimestamp(value.updatedAt)
  );
}

function isValidDatedRecord(value: unknown): value is DatedRecord {
  if (!isPlainObject(value)) return false;
  return (
    isValidIsoDate(value.localDate) &&
    "payload" in value &&
    isValidTimestamp(value.updatedAt)
  );
}

/**
 * 纯函数：校验备份 JSON 结构与版本号。
 * 严格保留 payload 内所有 null / empty / uncertain / 0 原始语义，绝不补 0。
 */
export function validateBackupPayload(raw: unknown): BackupValidationResult {
  if (!isPlainObject(raw)) {
    return { ok: false, error: "备份文件格式不正确，请选择有效的 JSON 备份。" };
  }
  if (raw.app !== LOCAL_DB_BACKUP_APP) {
    return {
      ok: false,
      error: "这不是本应用导出的备份文件，已取消导入。",
    };
  }
  if (
    typeof raw.schemaVersion !== "number" ||
    !Number.isInteger(raw.schemaVersion) ||
    raw.schemaVersion < 1 ||
    raw.schemaVersion > LOCAL_DB_SCHEMA_VERSION
  ) {
    return {
      ok: false,
      error: "备份文件版本暂不支持，请使用当前版本导出的备份。",
    };
  }
  if (typeof raw.exportedAt !== "string" || raw.exportedAt.length === 0) {
    return { ok: false, error: "备份文件缺少导出时间信息。" };
  }
  if (!isPlainObject(raw.data)) {
    return { ok: false, error: "备份文件缺少数据内容。" };
  }

  const { skinProfile, firstRecord, dailySkinLogs, dailyCheckins } = raw.data;

  if (skinProfile !== null && !isValidSingletonRecord(skinProfile)) {
    return { ok: false, error: "备份中的皮肤档案记录格式异常。" };
  }
  if (firstRecord !== null && !isValidSingletonRecord(firstRecord)) {
    return { ok: false, error: "备份中的首次基线记录格式异常。" };
  }
  if (
    !Array.isArray(dailySkinLogs) ||
    !dailySkinLogs.every(isValidDatedRecord)
  ) {
    return { ok: false, error: "备份中的每日皮肤记录格式异常。" };
  }
  if (
    !Array.isArray(dailyCheckins) ||
    !dailyCheckins.every(isValidDatedRecord)
  ) {
    return { ok: false, error: "备份中的日常记录格式异常。" };
  }

  return {
    ok: true,
    envelope: {
      app: LOCAL_DB_BACKUP_APP,
      schemaVersion: raw.schemaVersion,
      exportedAt: raw.exportedAt,
      data: {
        skinProfile,
        firstRecord,
        dailySkinLogs,
        dailyCheckins,
      },
    },
  };
}

/**
 * 纯函数：序列化备份信封为可读 JSON 字符串（不含照片 Blob）。
 */
export function serializeLocalBackup(envelope: LocalDbBackupEnvelope): string {
  return JSON.stringify(envelope, null, 2);
}

/**
 * 导出全部结构化本地记录（不含 skinPhotos 照片 Blob）。
 */
export async function exportLocalBackup(): Promise<LocalDbBackupEnvelope> {
  const db = getDb();
  if (!db) {
    return {
      app: LOCAL_DB_BACKUP_APP,
      schemaVersion: LOCAL_DB_SCHEMA_VERSION,
      exportedAt: new Date().toISOString(),
      data: {
        skinProfile: null,
        firstRecord: null,
        dailySkinLogs: [],
        dailyCheckins: [],
      },
    };
  }

  const [skinProfile, firstRecord, dailySkinLogs, dailyCheckins] =
    await Promise.all([
      db.skinProfile.get(SINGLETON_KEY),
      db.firstRecord.get(SINGLETON_KEY),
      db.dailySkinLogs.toArray(),
      db.dailyCheckins.toArray(),
    ]);

  return {
    app: LOCAL_DB_BACKUP_APP,
    schemaVersion: LOCAL_DB_SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    data: {
      skinProfile: skinProfile ?? null,
      firstRecord: firstRecord ?? null,
      dailySkinLogs,
      dailyCheckins,
    },
  };
}

/**
 * 校验并按 localDate 合并导入备份（同日期保留较新的 updatedAt）。
 * 写入完成后通知全部订阅的 Provider 同步重新 hydrate。
 */
export async function importLocalBackupByMerge(
  raw: unknown,
): Promise<ImportBackupResult> {
  const validated = validateBackupPayload(raw);
  if (!validated.ok) return validated;

  const db = getDb();
  if (!db) {
    return { ok: false, error: "当前浏览器环境不支持本地存储，无法导入备份。" };
  }

  const { envelope } = validated;
  const summary: ImportBackupSummary = {
    profileUpdated: false,
    firstRecordUpdated: false,
    skinDaysAdded: 0,
    skinDaysUpdated: 0,
    skinDaysSkipped: 0,
    checkinsAdded: 0,
    checkinsUpdated: 0,
    checkinsSkipped: 0,
  };

  await db.transaction(
    "rw",
    [db.skinProfile, db.firstRecord, db.dailySkinLogs, db.dailyCheckins],
    async () => {
      if (envelope.data.skinProfile) {
        const existing = await db.skinProfile.get(SINGLETON_KEY);
        if (
          !existing ||
          envelope.data.skinProfile.updatedAt >= existing.updatedAt
        ) {
          await db.skinProfile.put({
            ...envelope.data.skinProfile,
            key: SINGLETON_KEY,
          });
          summary.profileUpdated = true;
        }
      }

      if (envelope.data.firstRecord) {
        const existing = await db.firstRecord.get(SINGLETON_KEY);
        if (
          !existing ||
          envelope.data.firstRecord.updatedAt >= existing.updatedAt
        ) {
          await db.firstRecord.put({
            ...envelope.data.firstRecord,
            key: SINGLETON_KEY,
          });
          summary.firstRecordUpdated = true;
        }
      }

      for (const incoming of envelope.data.dailySkinLogs) {
        const existing = await db.dailySkinLogs.get(incoming.localDate);
        if (!existing) {
          await db.dailySkinLogs.put(incoming);
          summary.skinDaysAdded += 1;
        } else if (incoming.updatedAt >= existing.updatedAt) {
          await db.dailySkinLogs.put(incoming);
          summary.skinDaysUpdated += 1;
        } else {
          summary.skinDaysSkipped += 1;
        }
      }

      for (const incoming of envelope.data.dailyCheckins) {
        const existing = await db.dailyCheckins.get(incoming.localDate);
        if (!existing) {
          await db.dailyCheckins.put(incoming);
          summary.checkinsAdded += 1;
        } else if (incoming.updatedAt >= existing.updatedAt) {
          await db.dailyCheckins.put(incoming);
          summary.checkinsUpdated += 1;
        } else {
          summary.checkinsSkipped += 1;
        }
      }
    },
  );

  notifyLocalDbChange();
  return { ok: true, summary };
}

export async function readSkinProfile<T>(): Promise<SingletonRecord<T> | null> {
  const db = getDb();
  if (!db) return null;
  const record = await db.skinProfile.get(SINGLETON_KEY);
  return record ? (record as SingletonRecord<T>) : null;
}

export async function writeSkinProfile<T>(
  payload: T,
  updatedAt = Date.now(),
): Promise<void> {
  const db = getDb();
  if (!db) return;
  await db.skinProfile.put({ key: SINGLETON_KEY, payload, updatedAt });
}

export async function clearSkinProfile(): Promise<void> {
  const db = getDb();
  if (!db) return;
  await db.skinProfile.delete(SINGLETON_KEY);
}

export async function readFirstRecord<T>(): Promise<SingletonRecord<T> | null> {
  const db = getDb();
  if (!db) return null;
  const record = await db.firstRecord.get(SINGLETON_KEY);
  return record ? (record as SingletonRecord<T>) : null;
}

export async function writeFirstRecord<T>(
  payload: T,
  updatedAt = Date.now(),
): Promise<void> {
  const db = getDb();
  if (!db) return;
  await db.firstRecord.put({ key: SINGLETON_KEY, payload, updatedAt });
}

export async function readAllDailySkinLogs<T>(): Promise<DatedRecord<T>[]> {
  const db = getDb();
  if (!db) return [];
  const rows = await db.dailySkinLogs.toArray();
  return rows as DatedRecord<T>[];
}

export async function writeDailySkinLog<T>(
  localDate: string,
  payload: T,
  updatedAt = Date.now(),
): Promise<void> {
  const db = getDb();
  if (!db) return;
  await db.dailySkinLogs.put({ localDate, payload, updatedAt });
}

export async function readAllDailyCheckins<T>(): Promise<DatedRecord<T>[]> {
  const db = getDb();
  if (!db) return [];
  const rows = await db.dailyCheckins.toArray();
  return rows as DatedRecord<T>[];
}

export async function writeDailyCheckin<T>(
  localDate: string,
  payload: T,
  updatedAt = Date.now(),
): Promise<void> {
  const db = getDb();
  if (!db) return;
  await db.dailyCheckins.put({ localDate, payload, updatedAt });
}

export async function readAllSkinPhotos(): Promise<SkinPhotoRecord[]> {
  const db = getDb();
  if (!db) return [];
  return db.skinPhotos.orderBy("createdAt").toArray();
}

export async function writeSkinPhoto(record: SkinPhotoRecord): Promise<void> {
  const db = getDb();
  if (!db) return;
  await db.skinPhotos.put(record);
}

export async function deleteSkinPhoto(id: string): Promise<void> {
  const db = getDb();
  if (!db) return;
  await db.skinPhotos.delete(id);
}
