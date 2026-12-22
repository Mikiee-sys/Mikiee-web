export const FEEDBACK_CATEGORIES = [
  "suggestion",
  "bug",
  "experience",
  "other",
] as const;

export type FeedbackCategory = (typeof FEEDBACK_CATEGORIES)[number];

export const FEEDBACK_CATEGORY_LABELS: Record<FeedbackCategory, string> = {
  suggestion: "功能建议",
  bug: "遇到问题",
  experience: "使用感受",
  other: "其他",
};

export const FEEDBACK_MESSAGE_MIN = 5;
export const FEEDBACK_MESSAGE_MAX = 1500;
export const FEEDBACK_CONTACT_MAX = 120;
export const FEEDBACK_PAGE_PATH_MAX = 200;

export interface FeedbackInput {
  category?: unknown;
  message?: unknown;
  pagePath?: unknown;
  contact?: unknown;
}

export interface FeedbackPayload {
  category: FeedbackCategory;
  message: string;
  pagePath: string | null;
  contact: string | null;
}

export interface FeedbackFieldErrors {
  category?: string;
  message?: string;
  contact?: string;
}

export type FeedbackValidationResult =
  | { ok: true; data: FeedbackPayload }
  | { ok: false; error: string; fieldErrors: FeedbackFieldErrors };

function isFeedbackCategory(value: unknown): value is FeedbackCategory {
  return (
    typeof value === "string" &&
    (FEEDBACK_CATEGORIES as readonly string[]).includes(value)
  );
}

function normalizeOptionalString(value: unknown, maxLength: number): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  return trimmed.slice(0, maxLength);
}

function normalizePagePath(value: unknown): string | null {
  const raw = normalizeOptionalString(value, FEEDBACK_PAGE_PATH_MAX);
  if (!raw) return null;
  return raw.startsWith("/") ? raw : `/${raw}`;
}

export function validateFeedbackInput(
  input: FeedbackInput | null | undefined,
): FeedbackValidationResult {
  const fieldErrors: FeedbackFieldErrors = {};

  const category = input?.category;
  if (!isFeedbackCategory(category)) {
    fieldErrors.category = "请选择一条反馈类型。";
  }

  const message =
    typeof input?.message === "string" ? input.message.trim() : "";
  if (message.length < FEEDBACK_MESSAGE_MIN) {
    fieldErrors.message = `再多写几个字吧（至少 ${FEEDBACK_MESSAGE_MIN} 个字）。`;
  } else if (message.length > FEEDBACK_MESSAGE_MAX) {
    fieldErrors.message = `内容稍长，请控制在 ${FEEDBACK_MESSAGE_MAX} 字以内。`;
  }

  const rawContact =
    typeof input?.contact === "string" ? input.contact.trim() : "";
  if (rawContact.length > FEEDBACK_CONTACT_MAX) {
    fieldErrors.contact = `联系方式请控制在 ${FEEDBACK_CONTACT_MAX} 字以内。`;
  }

  if (Object.keys(fieldErrors).length > 0) {
    const firstError =
      fieldErrors.category ??
      fieldErrors.message ??
      fieldErrors.contact ??
      "请检查填写内容。";
    return { ok: false, error: firstError, fieldErrors };
  }

  return {
    ok: true,
    data: {
      category: category as FeedbackCategory,
      message,
      pagePath: normalizePagePath(input?.pagePath),
      contact: rawContact ? rawContact : null,
    },
  };
}

export function formatFeedbackText(
  payload: FeedbackPayload,
  submittedAtIso: string,
): string {
  const lines = [
    `[Mikiee 新反馈] ${FEEDBACK_CATEGORY_LABELS[payload.category]}`,
    `时间：${submittedAtIso}`,
    `页面：${payload.pagePath ?? "未提供"}`,
    `联系：${payload.contact ?? "未填写"}`,
    `内容：${payload.message}`,
  ];
  return lines.join("\n");
}
