"use client";

import { useState, type FormEvent } from "react";
import { OpticalBackLink } from "@/shared/components/optical-back-link";
import {
  FEEDBACK_CATEGORIES,
  FEEDBACK_CATEGORY_LABELS,
  FEEDBACK_CONTACT_MAX,
  FEEDBACK_MESSAGE_MAX,
  validateFeedbackInput,
  type FeedbackCategory,
  type FeedbackFieldErrors,
} from "../lib/validation";

type SubmitState = "idle" | "submitting" | "success" | "error";

interface FeedbackApiResponse {
  ok?: boolean;
  error?: string;
  fieldErrors?: FeedbackFieldErrors;
  delivery?: "configured" | "local-only";
}

export function FeedbackForm({
  initialPagePath = "/feedback",
}: {
  initialPagePath?: string;
}) {
  const [category, setCategory] = useState<FeedbackCategory>("suggestion");
  const [message, setMessage] = useState("");
  const [contact, setContact] = useState("");
  const [status, setStatus] = useState<SubmitState>("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FeedbackFieldErrors>({});
  const [deliveryMode, setDeliveryMode] = useState<
    "configured" | "local-only" | null
  >(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const validation = validateFeedbackInput({
      category,
      message,
      pagePath: initialPagePath,
      contact,
    });

    if (!validation.ok) {
      setFieldErrors(validation.fieldErrors);
      setErrorMessage(validation.error);
      setStatus("error");
      return;
    }

    setStatus("submitting");
    setErrorMessage(null);
    setFieldErrors({});

    try {
      const response = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validation.data),
      });

      const body = (await response.json().catch(() => ({}))) as FeedbackApiResponse;

      if (!response.ok || !body.ok) {
        setFieldErrors(body.fieldErrors ?? {});
        setErrorMessage(body.error ?? "暂时未能送出，请稍后再试。");
        setStatus("error");
        return;
      }

      setDeliveryMode(body.delivery ?? "configured");
      setStatus("success");
      setMessage("");
      setContact("");
    } catch {
      setErrorMessage("网络连接似乎中断了，请稍后再试。");
      setStatus("error");
    }
  }

  return (
    <main className="min-h-screen bg-canvas px-4 py-10 text-ink sm:px-6 sm:py-16">
      <div className="mx-auto w-full max-w-xl">
        <div className="mb-8">
          <OpticalBackLink href="/" label="返回首页" />
        </div>

        <section className="rounded-3xl border border-line bg-surface p-6 shadow-[var(--shadow-card)] sm:p-10">
          <header className="mb-8 space-y-2">
            <p className="text-xs font-medium tracking-widest text-ink-muted">
              体验反馈
            </p>
            <h1 className="font-serif text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              告诉我们哪里可以更好
            </h1>
            <p className="text-sm leading-relaxed text-ink-muted">
              无需登录，也不用写得很完整。一句建议、一个遇到的小问题，或者单纯说说用起来的感觉，都会直接送到开发者手里。
            </p>
          </header>

          {status === "success" ? (
            <div className="space-y-6 rounded-2xl border border-line bg-mist p-6">
              <div className="space-y-2">
                <h2 className="text-lg font-semibold text-ink">
                  已收到，谢谢你的分享
                </h2>
                <p className="text-sm leading-relaxed text-ink-muted">
                  {deliveryMode === "local-only"
                    ? "当前处于本地开发模式（尚未配置通知密钥），本次提交已走通完整校验流程。"
                    : "我们会认真阅读每一条反馈，持续把这里打磨得更温柔、更好用。"}
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setStatus("idle");
                    setDeliveryMode(null);
                  }}
                  className="inline-flex h-10 items-center justify-center rounded-full bg-primary px-5 text-sm font-medium text-surface transition-colors hover:bg-primary-hover"
                >
                  再写一条
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6" noValidate>
              <fieldset className="space-y-3">
                <legend className="text-sm font-medium text-ink">
                  想聊哪一方面？
                </legend>
                <div className="flex flex-wrap gap-2">
                  {FEEDBACK_CATEGORIES.map((item) => {
                    const active = category === item;
                    return (
                      <button
                        key={item}
                        type="button"
                        onClick={() => {
                          setCategory(item);
                          setFieldErrors((prev) => ({
                            ...prev,
                            category: undefined,
                          }));
                        }}
                        aria-pressed={active}
                        className={`rounded-full border px-4 py-2 text-sm transition-colors ${
                          active
                            ? "border-primary bg-mist font-medium text-primary"
                            : "border-line bg-surface text-ink-muted hover:border-ink-muted/40 hover:text-ink"
                        }`}
                      >
                        {FEEDBACK_CATEGORY_LABELS[item]}
                      </button>
                    );
                  })}
                </div>
                {fieldErrors.category ? (
                  <p className="text-xs text-accent">{fieldErrors.category}</p>
                ) : null}
              </fieldset>

              <div className="space-y-2">
                <div className="flex items-baseline justify-between gap-2">
                  <label
                    htmlFor="feedback-message"
                    className="text-sm font-medium text-ink"
                  >
                    具体内容
                  </label>
                  <span className="text-xs text-ink-muted">
                    {message.length} / {FEEDBACK_MESSAGE_MAX}
                  </span>
                </div>
                <textarea
                  id="feedback-message"
                  name="message"
                  rows={5}
                  maxLength={FEEDBACK_MESSAGE_MAX}
                  value={message}
                  onChange={(event) => {
                    setMessage(event.target.value);
                    if (fieldErrors.message) {
                      setFieldErrors((prev) => ({
                        ...prev,
                        message: undefined,
                      }));
                    }
                  }}
                  placeholder="比如：某个页面不太好找、点某个按钮没有反应、或者希望增加什么小功能……"
                  className="w-full resize-y rounded-2xl border border-line bg-canvas/50 px-4 py-3 text-sm leading-relaxed text-ink placeholder:text-ink-muted/70 focus:border-primary focus:bg-surface focus:outline-none"
                />
                {fieldErrors.message ? (
                  <p className="text-xs text-accent">{fieldErrors.message}</p>
                ) : null}
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="feedback-contact"
                  className="text-sm font-medium text-ink"
                >
                  联系方式
                  <span className="ml-1.5 text-xs font-normal text-ink-muted">
                    选填，方便需要时回复你
                  </span>
                </label>
                <input
                  id="feedback-contact"
                  name="contact"
                  type="text"
                  maxLength={FEEDBACK_CONTACT_MAX}
                  value={contact}
                  onChange={(event) => {
                    setContact(event.target.value);
                    if (fieldErrors.contact) {
                      setFieldErrors((prev) => ({
                        ...prev,
                        contact: undefined,
                      }));
                    }
                  }}
                  placeholder="邮箱或微信号（不填也可以提交）"
                  className="w-full rounded-2xl border border-line bg-canvas/50 px-4 py-3 text-sm text-ink placeholder:text-ink-muted/70 focus:border-primary focus:bg-surface focus:outline-none"
                />
                {fieldErrors.contact ? (
                  <p className="text-xs text-accent">{fieldErrors.contact}</p>
                ) : null}
              </div>

              {status === "error" && errorMessage ? (
                <div
                  role="alert"
                  className="rounded-2xl border border-accent/30 bg-accent-soft px-4 py-3 text-sm text-accent"
                >
                  {errorMessage}
                </div>
              ) : null}

              <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-ink-muted">
                  请勿在反馈中粘贴个人隐私照片或敏感健康详情。
                </p>
                <button
                  type="submit"
                  disabled={status === "submitting"}
                  className="inline-flex h-11 shrink-0 items-center justify-center rounded-full bg-primary px-7 text-sm font-medium text-surface transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {status === "submitting" ? "发送中…" : "发送反馈"}
                </button>
              </div>
            </form>
          )}
        </section>
      </div>
    </main>
  );
}
