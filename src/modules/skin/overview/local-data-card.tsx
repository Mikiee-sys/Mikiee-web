"use client";

import { useRef, useState } from "react";
import { quietLinkClass } from "@/shared/content/ui";
import {
  exportLocalBackup,
  importLocalBackupByMerge,
  serializeLocalBackup,
  type ImportBackupSummary,
} from "@/shared/lib/local-db";

function formatBackupFilename(iso: string): string {
  const datePart = iso.slice(0, 10);
  return `serein-backup-${datePart}.json`;
}

function formatImportSummary(summary: ImportBackupSummary): string {
  const parts: string[] = [];
  if (summary.profileUpdated) parts.push("皮肤档案已更新");
  if (summary.firstRecordUpdated) parts.push("首次基线已更新");
  if (summary.skinDaysAdded > 0 || summary.skinDaysUpdated > 0) {
    parts.push(
      `每日皮肤新增 ${summary.skinDaysAdded} 天、更新 ${summary.skinDaysUpdated} 天`,
    );
  }
  if (summary.checkinsAdded > 0 || summary.checkinsUpdated > 0) {
    parts.push(
      `日常记录新增 ${summary.checkinsAdded} 天、更新 ${summary.checkinsUpdated} 天`,
    );
  }
  if (parts.length === 0) {
    return "已完成校验：本机记录均已是较新版本，无需覆盖。";
  }
  return `已合并备份：${parts.join(" · ")}。`;
}

export function LocalDataCard() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleExport = async () => {
    setBusy(true);
    setNotice(null);
    setError(null);
    try {
      const envelope = await exportLocalBackup();
      const json = serializeLocalBackup(envelope);
      const blob = new Blob([json], { type: "application/json;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = formatBackupFilename(envelope.exportedAt);
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
      setNotice("已生成本地备份文件（.json），包含文字与数值记录，不含本地照片。");
    } catch {
      setError("导出暂时未成功，请稍后再试。");
    } finally {
      setBusy(false);
    }
  };

  const handleImportFile = async (file: File) => {
    setBusy(true);
    setNotice(null);
    setError(null);
    try {
      const text = await file.text();
      let parsed: unknown;
      try {
        parsed = JSON.parse(text);
      } catch {
        setError("无法读取该文件，请确认选择的是有效的 .json 备份文件。");
        return;
      }
      const result = await importLocalBackupByMerge(parsed);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setNotice(formatImportSummary(result.summary));
    } catch {
      setError("导入暂时未成功，请稍后再试。");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section
      aria-labelledby="local-data-heading"
      className="rounded-2xl bg-surface p-5 ring-1 ring-black/[0.05] shadow-[0_1px_3px_rgba(0,0,0,0.04),0_8px_24px_rgba(0,0,0,0.03)] sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-2xl">
          <h2 id="local-data-heading" className="text-xl leading-snug text-ink">
            本机记录与备份
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-ink-muted sm:text-base">
            你的皮肤与日常记录仅保存在本机浏览器，不上传服务器。你可以随时导出为
            <span className="font-semibold text-ink"> .json </span>
            备份（不含本地照片）；导入时会按日期温和合并，同一天保留较新的一次记录。
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={busy}
            className={quietLinkClass}
            onClick={() => void handleExport()}
          >
            导出本地备份（.json）
          </button>
          <button
            type="button"
            disabled={busy}
            className={quietLinkClass}
            onClick={() => fileInputRef.current?.click()}
          >
            导入备份恢复
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            className="sr-only"
            aria-label="选择本地备份文件"
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (file) {
                void handleImportFile(file);
              }
            }}
          />
        </div>
      </div>

      {notice ? (
        <p
          role="status"
          className="mt-4 rounded-xl border border-line bg-mist px-4 py-2.5 text-sm font-medium leading-relaxed text-ink"
        >
          {notice}
        </p>
      ) : null}

      {error ? (
        <p
          role="alert"
          className="mt-4 rounded-xl border border-line bg-accent-soft px-4 py-2.5 text-sm font-medium leading-relaxed text-ink"
        >
          {error}
        </p>
      ) : null}
    </section>
  );
}
