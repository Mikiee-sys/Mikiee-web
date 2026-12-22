"use client";

import { usePathname } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import {
  FEEDBACK_CONTACT_MAX,
  FEEDBACK_MESSAGE_MAX,
  FEEDBACK_MESSAGE_MIN,
  validateFeedbackInput,
  type FeedbackCategory,
  type FeedbackFieldErrors,
} from "../lib/validation";

const QUICK_CATEGORIES: { value: FeedbackCategory; label: string }[] = [
  { value: "bug", label: "遇到报错/卡顿" },
  { value: "suggestion", label: "想要的新功能" },
  { value: "experience", label: "体验建议/吐槽" },
];

const HIDDEN_FAB_PREFIXES = ["/community", "/feedback", "/hero-lab"];

interface BetaFeedbackContextValue {
  openFeedback: (defaultCategory?: FeedbackCategory) => void;
}

const BetaFeedbackContext = createContext<BetaFeedbackContextValue | null>(
  null,
);

export function useBetaFeedback() {
  const ctx = useContext(BetaFeedbackContext);
  if (!ctx) {
    throw new Error("useBetaFeedback must render inside BetaFeedbackProvider");
  }
  return ctx;
}

export function BetaFeedbackButton({
  label = "内测反馈",
  className = "",
}: {
  label?: string;
  className?: string;
}) {
  const { openFeedback } = useBetaFeedback();
  return (
    <button
      type="button"
      onClick={() => openFeedback()}
      className={`inline-flex min-h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-mist px-3.5 text-sm font-semibold text-primary ring-1 ring-primary/15 transition-colors hover:bg-sand ${className}`}
    >
      <span
        aria-hidden="true"
        className="size-1.5 rounded-full bg-primary"
      />
      {label}
    </button>
  );
}

function shouldShowFloatingBubble(pathname: string): boolean {
  if (!pathname || pathname === "/") return false;
  return !HIDDEN_FAB_PREFIXES.some((prefix) => pathname.startsWith(prefix));
}

export function BetaFeedbackProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname() || "/";
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const messageId = useId();
  const contactId = useId();

  const [isOpen, setIsOpen] = useState(false);
  const [category, setCategory] = useState<FeedbackCategory>("experience");
  const [message, setMessage] = useState("");
  const [contact, setContact] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FeedbackFieldErrors>({});
  const [submitted, setSubmitted] = useState(false);
  const [deliveryMode, setDeliveryMode] = useState<
    "configured" | "local-only" | null
  >(null);

  const openFeedback = useCallback((defaultCategory?: FeedbackCategory) => {
    if (defaultCategory) setCategory(defaultCategory);
    setError(null);
    setFieldErrors({});
    setSubmitted(false);
    setDeliveryMode(null);
    setIsOpen(true);
  }, []);

  const closeDialog = useCallback(() => {
    dialogRef.current?.close();
    setIsOpen(false);
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setFieldErrors({});

    const validation = validateFeedbackInput({
      category,
      message,
      pagePath: pathname,
      contact,
    });

    if (!validation.ok) {
      setError(validation.error);
      setFieldErrors(validation.fieldErrors);
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validation.data),
      });
      const result = (await response.json().catch(() => null)) as
        | { ok?: boolean; error?: string; fieldErrors?: FeedbackFieldErrors; delivery?: "configured" | "local-only" }
        | null;

      if (!response.ok || !result?.ok) {
        setError(result?.error ?? "发送暂时未成功，请稍后再试。");
        if (result?.fieldErrors) setFieldErrors(result.fieldErrors);
        return;
      }

      setSubmitted(true);
      setDeliveryMode(result.delivery ?? null);
      setMessage("");
      setContact("");
    } catch {
      setError("网络暂时不太稳定，请稍后再试。");
    } finally {
      setSubmitting(false);
    }
  };

  const contextValue = useMemo<BetaFeedbackContextValue>(
    () => ({ openFeedback }),
    [openFeedback],
  );

  const showBubble = shouldShowFloatingBubble(pathname);

  return (
    <BetaFeedbackContext.Provider value={contextValue}>
      {children}

      {showBubble ? (
        <button
          type="button"
          onClick={() => openFeedback()}
          aria-label="打开内测反馈弹窗"
          className="fixed right-5 bottom-[max(1.25rem,env(safe-area-inset-bottom))] z-40 hidden min-h-11 cursor-pointer items-center gap-2 rounded-full border border-line bg-surface/95 px-4 py-2 text-sm font-semibold text-ink shadow-card backdrop-blur-xl transition-transform hover:-translate-y-0.5 hover:border-primary/30 hover:text-primary sm:inline-flex"
        >
          <span
            aria-hidden="true"
            className="size-2 rounded-full bg-primary"
          />
          提建议
        </button>
      ) : null}

      <dialog
        ref={dialogRef}
        data-testid="beta-feedback-dialog"
        aria-labelledby={titleId}
        onClick={(event) => {
          if (event.target === event.currentTarget) closeDialog();
        }}
        onClose={() => setIsOpen(false)}
        className="m-auto w-[min(32rem,calc(100vw-1.5rem))] max-h-[calc(100vh-1.5rem)] overflow-auto rounded-2xl border border-line bg-surface p-0 text-ink shadow-card backdrop:bg-ink/25 backdrop:backdrop-blur-sm"
      >
        <div className="p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2
                id={titleId}
                className="font-sans text-xl font-semibold leading-snug text-ink"
              >
                内测反馈
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-ink-muted">
                无需登录，说说你遇到的卡顿、想要的功能或使用感受。当前页面路径会自动附带（
                <span className="font-medium text-ink">{pathname}</span>）。
              </p>
            </div>
            <button
              type="button"
              onClick={closeDialog}
              aria-label="关闭反馈弹窗"
              className="inline-flex min-h-9 min-w-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-sm font-semibold text-ink-muted transition-colors hover:bg-canvas hover:text-ink"
            >
              ✕
            </button>
          </div>

          {submitted ? (
            <div className="mt-5 rounded-2xl border border-line bg-mist p-4">
              <p className="text-base font-semibold text-ink">
                谢谢你，我们收到了。
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
                {deliveryMode === "local-only"
                  ? "当前为本地开发环境且尚未配置通知 Webhook / 邮件密钥，表单校验与提交流程已跑通；线上配置 .env.local 后会实时推送到开发者。"
                  : "已通过当前配置的通知通道发送给开发者，如果留下了联系方式，我们会尽快回复你。"}
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setError(null);
                  }}
                  className="inline-flex min-h-10 cursor-pointer items-center rounded-full border border-line bg-surface px-4 text-sm font-semibold text-ink transition-colors hover:border-primary/40 hover:text-primary"
                >
                  再写一条
                </button>
                <button
                  type="button"
                  onClick={closeDialog}
                  className="inline-flex min-h-10 cursor-pointer items-center rounded-full bg-primary px-5 text-sm font-semibold text-surface transition-colors hover:bg-primary-hover"
                >
                  返回页面
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={(e) => void handleSubmit(e)} className="mt-5 grid gap-4">
              <fieldset className="border-0 p-0">
                <legend className="text-sm font-semibold text-ink">
                  反馈类型
                </legend>
                <div className="mt-2 flex flex-wrap gap-2">
                  {QUICK_CATEGORIES.map((item) => {
                    const active = category === item.value;
                    return (
                      <button
                        key={item.value}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setCategory(item.value)}
                        className={
                          active
                            ? "inline-flex min-h-10 cursor-pointer items-center rounded-full bg-primary px-4 text-sm font-semibold text-surface"
                            : "inline-flex min-h-10 cursor-pointer items-center rounded-full border border-line bg-canvas px-4 text-sm font-medium text-ink hover:border-primary/40"
                        }
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>
                {fieldErrors.category ? (
                  <p className="mt-1.5 text-xs font-medium text-accent">
                    {fieldErrors.category}
                  </p>
                ) : null}
              </fieldset>

              <div>
                <label
                  htmlFor={messageId}
                  className="block text-sm font-semibold text-ink"
                >
                  想说的话（{FEEDBACK_MESSAGE_MIN}~{FEEDBACK_MESSAGE_MAX} 字）
                </label>
                <textarea
                  id={messageId}
                  rows={4}
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  maxLength={FEEDBACK_MESSAGE_MAX}
                  placeholder="例如：某个按钮点不了、希望增加什么小功能、哪里的文字读着不太舒服……"
                  className="mt-1.5 w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-sm leading-relaxed text-ink placeholder:text-ink-muted focus:border-primary focus:outline-none"
                />
                {fieldErrors.message ? (
                  <p className="mt-1.5 text-xs font-medium text-accent">
                    {fieldErrors.message}
                  </p>
                ) : null}
              </div>

              <div>
                <label
                  htmlFor={contactId}
                  className="block text-sm font-semibold text-ink"
                >
                  联系方式（选填）
                </label>
                <input
                  id={contactId}
                  type="text"
                  value={contact}
                  onChange={(event) => setContact(event.target.value)}
                  maxLength={FEEDBACK_CONTACT_MAX}
                  placeholder="小红书 / 微信 / 邮箱（仅用于必要时联系你）"
                  className="mt-1.5 min-h-11 w-full rounded-xl border border-line bg-canvas px-3.5 text-sm text-ink placeholder:text-ink-muted focus:border-primary focus:outline-none"
                />
                {fieldErrors.contact ? (
                  <p className="mt-1.5 text-xs font-medium text-accent">
                    {fieldErrors.contact}
                  </p>
                ) : null}
              </div>

              {error ? (
                <p
                  role="alert"
                  className="rounded-xl border border-line bg-accent-soft px-3.5 py-2.5 text-sm font-medium text-ink"
                >
                  {error}
                </p>
              ) : null}

              <div className="flex flex-wrap items-center justify-end gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={closeDialog}
                  className="inline-flex min-h-10 cursor-pointer items-center rounded-full border border-line bg-surface px-4 text-sm font-medium text-ink-muted hover:text-ink"
                >
                  取消
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex min-h-10 cursor-pointer items-center rounded-full bg-primary px-5 text-sm font-semibold text-surface transition-colors hover:bg-primary-hover disabled:opacity-60"
                >
                  {submitting ? "发送中…" : "发送反馈"}
                </button>
              </div>
            </form>
          )}
        </div>
      </dialog>
    </BetaFeedbackContext.Provider>
  );
}
