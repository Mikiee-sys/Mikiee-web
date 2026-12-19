import { NextResponse } from "next/server";
import {
  FEEDBACK_CATEGORY_LABELS,
  formatFeedbackText,
  validateFeedbackInput,
  type FeedbackPayload,
} from "@/modules/feedback";

export const runtime = "nodejs";

type WebhookKind = "feishu" | "wecom" | "generic";

function resolveWebhookKind(url: string): WebhookKind {
  const explicit = process.env.FEEDBACK_WEBHOOK_KIND?.trim().toLowerCase();
  if (explicit === "feishu" || explicit === "wecom" || explicit === "generic") {
    return explicit;
  }
  const lowerUrl = url.toLowerCase();
  if (lowerUrl.includes("feishu.cn") || lowerUrl.includes("larksuite.com")) {
    return "feishu";
  }
  if (lowerUrl.includes("qyapi.weixin.qq.com")) {
    return "wecom";
  }
  return "generic";
}

function buildWebhookBody(
  kind: WebhookKind,
  payload: FeedbackPayload,
  text: string,
  submittedAtIso: string,
) {
  if (kind === "feishu") {
    return {
      msg_type: "text",
      content: { text },
    };
  }
  if (kind === "wecom") {
    return {
      msgtype: "text",
      text: { content: text },
    };
  }
  return {
    source: "mikiee-web",
    submittedAt: submittedAtIso,
    category: payload.category,
    categoryLabel: FEEDBACK_CATEGORY_LABELS[payload.category],
    pagePath: payload.pagePath,
    contact: payload.contact,
    message: payload.message,
    text,
  };
}

async function sendViaWebhook(
  webhookUrl: string,
  payload: FeedbackPayload,
  text: string,
  submittedAtIso: string,
): Promise<boolean> {
  const kind = resolveWebhookKind(webhookUrl);
  const response = await fetch(webhookUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(buildWebhookBody(kind, payload, text, submittedAtIso)),
  });
  return response.ok;
}

async function sendViaResend(
  apiKey: string,
  toEmail: string,
  fromEmail: string,
  payload: FeedbackPayload,
  text: string,
): Promise<boolean> {
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: fromEmail,
      to: [toEmail],
      subject: `[Mikiee 反馈] ${FEEDBACK_CATEGORY_LABELS[payload.category]}`,
      text,
    }),
  });
  return response.ok;
}

export async function POST(request: Request) {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "请求格式不正确，请重新提交。" },
      { status: 400 },
    );
  }

  const validation = validateFeedbackInput(
    rawBody && typeof rawBody === "object"
      ? (rawBody as Record<string, unknown>)
      : null,
  );

  if (!validation.ok) {
    return NextResponse.json(
      {
        ok: false,
        error: validation.error,
        fieldErrors: validation.fieldErrors,
      },
      { status: 400 },
    );
  }

  const submittedAtIso = new Date().toISOString();
  const formattedText = formatFeedbackText(validation.data, submittedAtIso);

  const webhookUrl = process.env.FEEDBACK_WEBHOOK_URL?.trim();
  const resendApiKey = process.env.RESEND_API_KEY?.trim();
  const feedbackToEmail = process.env.FEEDBACK_TO_EMAIL?.trim();
  const feedbackFromEmail =
    process.env.FEEDBACK_FROM_EMAIL?.trim() || "onboarding@resend.dev";

  const hasWebhook = Boolean(webhookUrl);
  const hasResend = Boolean(resendApiKey && feedbackToEmail);

  if (!hasWebhook && !hasResend) {
    if (process.env.NODE_ENV !== "production") {
      return NextResponse.json(
        { ok: true, delivery: "local-only" },
        { status: 200 },
      );
    }
    return NextResponse.json(
      { ok: false, error: "反馈通道尚未完成配置，请稍后再试。" },
      { status: 503 },
    );
  }

  const tasks: Promise<boolean>[] = [];
  if (hasWebhook && webhookUrl) {
    tasks.push(
      sendViaWebhook(webhookUrl, validation.data, formattedText, submittedAtIso),
    );
  }
  if (hasResend && resendApiKey && feedbackToEmail) {
    tasks.push(
      sendViaResend(
        resendApiKey,
        feedbackToEmail,
        feedbackFromEmail,
        validation.data,
        formattedText,
      ),
    );
  }

  try {
    const results = await Promise.all(tasks);
    if (results.some(Boolean)) {
      return NextResponse.json(
        { ok: true, delivery: "configured" },
        { status: 200 },
      );
    }
    return NextResponse.json(
      { ok: false, error: "通知发送失败，请稍后再试。" },
      { status: 502 },
    );
  } catch {
    return NextResponse.json(
      { ok: false, error: "反馈通道暂时不可用，请稍后再试。" },
      { status: 502 },
    );
  }
}
