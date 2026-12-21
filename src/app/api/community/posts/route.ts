import { NextResponse } from "next/server";

const ALLOWED_TOPICS = new Set([
  "plateau",
  "pitfall",
  "medical",
  "mindset",
  "gentle_progress",
]);
const ALLOWED_NATURES = new Set([
  "life_note",
  "skincare_feel",
  "medical_visit",
]);
const ALLOWED_IDENTITIES = new Set(["anonymous", "nickname"]);
const MAX_MEDIA_COUNT = 4;

interface RawMediaItem {
  id?: unknown;
  alt?: unknown;
  previewUrl?: unknown;
  blurredByDefault?: unknown;
}

function sanitizeMedia(raw: unknown) {
  if (!Array.isArray(raw)) return [];
  return raw.slice(0, MAX_MEDIA_COUNT).map((item, idx) => {
    const entry = (item && typeof item === "object" ? item : {}) as RawMediaItem;
    const previewUrl =
      typeof entry.previewUrl === "string" &&
      (entry.previewUrl.startsWith("https://") ||
        entry.previewUrl.startsWith("data:image/"))
        ? entry.previewUrl
        : undefined;
    return {
      id:
        typeof entry.id === "string" && entry.id.trim()
          ? entry.id.trim().slice(0, 80)
          : `media-${idx + 1}`,
      alt:
        typeof entry.alt === "string" && entry.alt.trim()
          ? entry.alt.trim().slice(0, 120)
          : "社区分享附图（默认毛玻璃保护）",
      previewUrl,
      blurredByDefault: entry.blurredByDefault !== false,
    };
  });
}

export async function GET() {
  const readUrl = process.env.CLOUDBASE_COMMUNITY_READ_URL?.trim();
  if (!readUrl) {
    return NextResponse.json(
      { ok: true, source: "seed", posts: [], cloudConfigured: false },
      { status: 200 },
    );
  }

  const secret = process.env.CLOUDBASE_FN_SECRET?.trim();
  try {
    const response = await fetch(readUrl, {
      method: "GET",
      headers: secret
        ? {
            Authorization: `Bearer ${secret}`,
            "x-serein-fn-secret": secret,
          }
        : undefined,
      cache: "no-store",
    });
    if (!response.ok) {
      return NextResponse.json(
        { ok: true, source: "seed", posts: [], cloudConfigured: true },
        { status: 200 },
      );
    }
    const payload = (await response.json().catch(() => null)) as {
      posts?: unknown;
    } | null;
    const posts = Array.isArray(payload?.posts) ? payload.posts : [];
    return NextResponse.json(
      { ok: true, source: "cloudbase", posts, cloudConfigured: true },
      { status: 200 },
    );
  } catch {
    return NextResponse.json(
      { ok: true, source: "seed", posts: [], cloudConfigured: true },
      { status: 200 },
    );
  }
}

export async function POST(request: Request) {
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "请求格式不正确，请重新提交。" },
      { status: 400 },
    );
  }

  const body = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : null;
  if (!body) {
    return NextResponse.json(
      { ok: false, error: "请求内容为空。" },
      { status: 400 },
    );
  }

  const topic = typeof body.topic === "string" ? body.topic : "";
  const nature = typeof body.nature === "string" ? body.nature : "";
  const identityMode =
    typeof body.identityMode === "string" && ALLOWED_IDENTITIES.has(body.identityMode)
      ? body.identityMode
      : "anonymous";
  const nickname =
    typeof body.nickname === "string" ? body.nickname.trim().slice(0, 40) : "";
  const title =
    typeof body.title === "string" ? body.title.trim().slice(0, 80) : "";
  const bodyParagraphs = Array.isArray(body.bodyParagraphs)
    ? body.bodyParagraphs
        .map((p) => (typeof p === "string" ? p.trim() : ""))
        .filter(Boolean)
        .slice(0, 20)
    : [];
  const contextTags = Array.isArray(body.contextTags)
    ? body.contextTags
        .map((t) => (typeof t === "string" ? t.trim() : ""))
        .filter(Boolean)
        .slice(0, 8)
    : [];
  const checkinSummary =
    typeof body.checkinSummary === "string" && body.checkinSummary.trim()
      ? body.checkinSummary.trim().slice(0, 240)
      : undefined;
  const inviteCode =
    typeof body.inviteCode === "string" ? body.inviteCode.trim().slice(0, 64) : "";
  const media = sanitizeMedia(body.media);

  if (!ALLOWED_TOPICS.has(topic) || !ALLOWED_NATURES.has(nature)) {
    return NextResponse.json(
      { ok: false, error: "请选择有效的话题与内容性质。" },
      { status: 400 },
    );
  }
  if (!title || bodyParagraphs.length === 0) {
    return NextResponse.json(
      { ok: false, error: "请填写标题和正文内容。" },
      { status: 400 },
    );
  }

  const submitUrl = process.env.CLOUDBASE_SUBMIT_POST_URL?.trim();
  if (!submitUrl) {
    return NextResponse.json(
      { ok: true, mode: "local", status: "session" },
      { status: 200 },
    );
  }

  if (!inviteCode) {
    return NextResponse.json(
      { ok: false, error: "内测期间请填写邀请码后再提交分享。" },
      { status: 400 },
    );
  }

  const secret = process.env.CLOUDBASE_FN_SECRET?.trim();
  try {
    const response = await fetch(submitUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(secret
          ? {
              Authorization: `Bearer ${secret}`,
              "x-serein-fn-secret": secret,
            }
          : {}),
      },
      body: JSON.stringify({
        identityMode,
        nickname,
        topic,
        nature,
        title,
        bodyParagraphs,
        contextTags,
        checkinSummary,
        media,
        inviteCode,
      }),
    });
    const result = (await response.json().catch(() => null)) as {
      ok?: boolean;
      id?: string;
      status?: string;
      error?: string;
    } | null;

    if (!response.ok || !result?.ok) {
      return NextResponse.json(
        { ok: false, error: result?.error ?? "提交暂时未成功，请检查邀请码后重试。" },
        { status: response.status >= 400 ? response.status : 502 },
      );
    }

    return NextResponse.json(
      { ok: true, mode: "cloudbase", status: "pending", id: result.id },
      { status: 200 },
    );
  } catch {
    return NextResponse.json(
      { ok: false, error: "社区云端通道暂时不可用，请稍后再试。" },
      { status: 502 },
    );
  }
}
