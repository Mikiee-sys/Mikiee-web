"use strict";

const crypto = require("node:crypto");

const DEFAULT_RDB_REST_URL =
  "https://serein-web-d3g2yi6qj2e7779f7.api.tcloudbasegateway.com/v1/rdb/rest";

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

function getConfig() {
  const baseUrl = (
    process.env.SEREIN_DB_URL ||
    process.env.CLOUDBASE_RDB_REST_URL ||
    process.env.CLOUDBASE_SUPABASE_URL ||
    DEFAULT_RDB_REST_URL
  )
    .replace(/\/+$/, "")
    .replace(/\/supabase$/, "/v1/rdb/rest");
  const apiKey = (
    process.env.SEREIN_DB_KEY ||
    process.env.CLOUDBASE_API_KEY ||
    ""
  ).trim();
  return { baseUrl, apiKey };
}

function sha256(value) {
  return crypto.createHash("sha256").update(String(value).trim()).digest("hex");
}

function parseJsonBody(event) {
  if (event && typeof event.body === "string") {
    try {
      return JSON.parse(event.body);
    } catch {
      return null;
    }
  }
  return event && typeof event === "object" ? event : null;
}

function jsonResponse(statusCode, payload) {
  return {
    statusCode,
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify(payload),
  };
}

function sanitizeMedia(rawMedia) {
  if (!Array.isArray(rawMedia)) return [];
  return rawMedia.slice(0, MAX_MEDIA_COUNT).map((item, idx) => ({
    id:
      typeof item?.id === "string" && item.id.trim()
        ? item.id.trim().slice(0, 80)
        : `media-${idx + 1}`,
    alt:
      typeof item?.alt === "string"
        ? item.alt.trim().slice(0, 120)
        : "社区分享附图（默认毛玻璃保护）",
    previewUrl:
      typeof item?.previewUrl === "string" &&
      (item.previewUrl.startsWith("https://") ||
        item.previewUrl.startsWith("data:image/"))
        ? item.previewUrl
        : undefined,
    blurredByDefault: item?.blurredByDefault !== false,
  }));
}

async function pgRestRequest(path, options = {}) {
  const { baseUrl, apiKey } = getConfig();
  if (!apiKey) {
    throw new Error("missing_api_key");
  }
  const response = await fetch(`${baseUrl}/${path}`, {
    ...options,
    headers: {
      apikey: apiKey,
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      Accept: "application/json",
      ...(options.headers || {}),
    },
  });
  if (!response.ok) {
    throw new Error(`pg_rest_${response.status}`);
  }
  const text = await response.text();
  return text ? JSON.parse(text) : null;
}

async function verifyAndConsumeInviteCode(inviteCode) {
  const normalized = String(inviteCode || "").trim();
  if (!normalized) return { ok: false, reason: "请填写内测邀请码。" };

  const codeHash = sha256(normalized);

  // 方式一：优先匹配环境变量 BETA_INVITE_CODES（逗号分隔）
  const envCodes = (process.env.BETA_INVITE_CODES || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  if (envCodes.length > 0 && envCodes.includes(normalized)) {
    return { ok: true, codeHash };
  }

  // 方式二：查询 PostgreSQL community_invite_codes 表并尝试递增使用次数
  const rows = await pgRestRequest(
    `community_invite_codes?select=code_hash,max_uses,used_count,active&code_hash=eq.${encodeURIComponent(codeHash)}&limit=1`,
  );
  const record = Array.isArray(rows) ? rows[0] : null;
  if (record && record.active && record.used_count < record.max_uses) {
    await pgRestRequest(
      `community_invite_codes?code_hash=eq.${encodeURIComponent(codeHash)}&used_count=eq.${record.used_count}`,
      {
        method: "PATCH",
        headers: { Prefer: "return=minimal" },
        body: JSON.stringify({ used_count: Number(record.used_count) + 1 }),
      },
    );
    return { ok: true, codeHash };
  }

  return { ok: false, reason: "邀请码无效、已停用或已达使用上限。" };
}

function extractProvidedSecret(event) {
  const rawHeaders = event?.headers || {};
  const lower = {};
  for (const [k, v] of Object.entries(rawHeaders)) {
    lower[String(k).toLowerCase()] = Array.isArray(v) ? v[0] : String(v || "");
  }
  const auth = (lower["authorization"] || "").trim();
  if (auth.toLowerCase().startsWith("bearer ")) {
    return auth.slice(7).trim();
  }
  const headerSecret = (
    lower["x-serein-fn-secret"] ||
    lower["x-cloudbase-fn-secret"] ||
    ""
  ).trim();
  if (headerSecret) return headerSecret;
  const qs = event?.queryStringParameters || {};
  return String(qs.secret || qs.fnSecret || "").trim();
}

exports.main = async (event) => {
  const expectedSecret = (
    process.env.SEREIN_FN_SECRET ||
    process.env.CLOUDBASE_FN_SECRET ||
    ""
  ).trim();
  const providedSecret = extractProvidedSecret(event);
  if (expectedSecret && providedSecret !== expectedSecret) {
    return jsonResponse(403, { ok: false, error: "无权调用该接口。" });
  }

  const body = parseJsonBody(event);
  if (!body) {
    return jsonResponse(400, { ok: false, error: "请求体格式不正确。" });
  }

  const identityMode = ALLOWED_IDENTITIES.has(body.identityMode)
    ? body.identityMode
    : "anonymous";
  const nickname =
    typeof body.nickname === "string" ? body.nickname.trim().slice(0, 40) : "";
  const authorName =
    identityMode === "nickname" && nickname ? nickname : "匿名同行者";
  const topic = body.topic;
  const nature = body.nature;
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
      : null;
  const media = sanitizeMedia(body.media);

  if (!ALLOWED_TOPICS.has(topic) || !ALLOWED_NATURES.has(nature)) {
    return jsonResponse(400, { ok: false, error: "话题或内容性质不合法。" });
  }
  if (!title || bodyParagraphs.length === 0) {
    return jsonResponse(400, { ok: false, error: "请填写标题和正文内容。" });
  }

  try {
    const inviteResult = await verifyAndConsumeInviteCode(body.inviteCode);
    if (!inviteResult.ok) {
      return jsonResponse(403, { ok: false, error: inviteResult.reason });
    }

    const postId = `post-${Date.now()}-${crypto.randomBytes(4).toString("hex")}`;
    await pgRestRequest("community_posts", {
      method: "POST",
      headers: { Prefer: "return=minimal" },
      body: JSON.stringify({
        id: postId,
        author_name: authorName,
        identity_mode: identityMode,
        topic,
        nature,
        title,
        body_paragraphs: bodyParagraphs,
        context_tags: contextTags,
        checkin_summary: checkinSummary,
        media,
        status: "pending",
        invite_code_hash: inviteResult.codeHash,
      }),
    });

    return jsonResponse(200, {
      ok: true,
      id: postId,
      status: "pending",
    });
  } catch {
    return jsonResponse(500, {
      ok: false,
      error: "提交暂时未成功，请稍后再试。",
    });
  }
};
