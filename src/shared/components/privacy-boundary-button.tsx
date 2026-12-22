"use client";

import { useId, useRef, useState } from "react";

export function PrivacyBoundaryButton({
  className = "",
}: {
  className?: string;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [open, setOpen] = useState(false);

  const openDialog = () => {
    setOpen(true);
    dialogRef.current?.showModal();
  };

  const closeDialog = () => {
    dialogRef.current?.close();
    setOpen(false);
  };

  return (
    <>
      <button
        type="button"
        onClick={openDialog}
        className={`inline-flex min-h-10 cursor-pointer items-center text-sm font-medium text-ink-muted underline-offset-4 transition-colors hover:text-primary hover:underline ${className}`}
      >
        隐私与边界说明
      </button>

      <dialog
        ref={dialogRef}
        data-testid="privacy-boundary-dialog"
        aria-labelledby={titleId}
        onClick={(event) => {
          if (event.target === event.currentTarget) closeDialog();
        }}
        onClose={() => setOpen(false)}
        data-open={open ? "true" : "false"}
        className="m-auto w-[min(30rem,calc(100vw-1.5rem))] overflow-auto rounded-2xl border border-line bg-surface p-0 text-ink shadow-card backdrop:bg-ink/25 backdrop:backdrop-blur-sm"
      >
        <div className="p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <h2
              id={titleId}
              className="font-sans text-xl font-semibold leading-snug text-ink"
            >
              隐私与边界说明
            </h2>
            <button
              type="button"
              onClick={closeDialog}
              aria-label="关闭隐私与边界说明"
              className="inline-flex min-h-9 min-w-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-sm font-semibold text-ink-muted transition-colors hover:bg-canvas hover:text-ink"
            >
              ✕
            </button>
          </div>

          <ul className="mt-4 grid gap-3.5 p-0 text-sm leading-relaxed text-ink list-none">
            <li className="rounded-xl border border-line bg-canvas px-4 py-3">
              <strong className="font-semibold text-primary">
                个人记录只存本机：
              </strong>
              皮肤档案、分区记录、每日打卡与本地照片仅保存在你当前浏览器的本地存储中，不上传服务器；清理缓存前可到「皮肤管理」导出 `.json` 备份。
            </li>
            <li className="rounded-xl border border-line bg-canvas px-4 py-3">
              <strong className="font-semibold text-primary">
                社区为个人体验，非医疗诊断：
              </strong>
              站内的趋势观察与社区分享仅陈述同步变化与个人感受，不构成任何医疗诊断、因果定性或用药建议。
            </li>
            <li className="rounded-xl border border-line bg-canvas px-4 py-3">
              <strong className="font-semibold text-primary">
                删帖与联系渠道：
              </strong>
              如需协助删除内容、反馈隐私顾虑或提出建议，请点击顶部「内测反馈」入口并可选填联系方式，我们会尽快跟进处理。
            </li>
          </ul>

          <div className="mt-5 flex justify-end">
            <button
              type="button"
              onClick={closeDialog}
              className="inline-flex min-h-10 cursor-pointer items-center rounded-full bg-primary px-5 text-sm font-semibold text-surface transition-colors hover:bg-primary-hover"
            >
              我知道了
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
