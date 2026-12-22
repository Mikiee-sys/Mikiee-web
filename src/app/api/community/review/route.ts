import { NextResponse } from "next/server";

const DEFAULT_RDB_REST_URL =
  "https://serein-web-d3g2yi6qj2e7779f7.api.tcloudbasegateway.com/v1/rdb/rest";

function getConfig() {
  const baseUrl = (process.env.SEREIN_DB_URL || DEFAULT_RDB_REST_URL).replace(/\/+$/, "");
  const apiKey = (process.env.SEREIN_DB_KEY || "").trim();
  const adminToken = (process.env.ADMIN_REVIEW_TOKEN || "").trim();
  return { baseUrl, apiKey, adminToken };
}

function isAuthorized(request: Request, adminToken: string): boolean {
  if (!adminToken) return false;
  const auth = request.headers.get("authorization") || "";
  if (!auth.toLowerCase().startsWith("bearer ")) return false;
  return auth.slice(7).trim() === adminToken;
}

export async function GET(request: Request) {
  const { baseUrl, apiKey, adminToken } = getConfig();
  if (!adminToken) {
    return NextResponse.json(
      { ok: false, error: "尚未在环境变量配置 ADMIN_REVIEW_TOKEN。" },
      { status: 503 },
    );
  }
  if (!isAuthorized(request, adminToken)) {
    return NextResponse.json({ ok: false, error: "审核密钥不正确。" }, { status: 401 });
  }
  if (!apiKey) {
    return NextResponse.json(
      { ok: false, error: "尚未配置 SEREIN_DB_KEY。" },
      { status: 503 },
    );
  }

  const headers = {
    apikey: apiKey,
    Authorization: `Bearer ${apiKey}`,
    Accept: "application/json",
  };
  try {
    const [postsRes, repliesRes] = await Promise.all([
      fetch(
        `${baseUrl}/community_posts?select=id,author_name,topic,nature,title,body_paragraphs,created_at,status&status=eq.pending&order=created_at.desc&limit=50`,
        { headers, cache: "no-store" },
      ),
      fetch(
        `${baseUrl}/community_replies?select=id,post_id,author_name,body,created_at,status&status=eq.pending&order=created_at.desc&limit=50`,
        { headers, cache: "no-store" },
      ),
    ]);
    const posts = postsRes.ok ? await postsRes.json() : [];
    const replies = repliesRes.ok ? await repliesRes.json() : [];
    return NextResponse.json({ ok: true, posts, replies }, { status: 200 });
  } catch {
    return NextResponse.json({ ok: false, error: "读取待审队列失败。" }, { status: 502 });
  }
}

export async function POST(request: Request) {
  const { baseUrl, apiKey, adminToken } = getConfig();
  if (!adminToken || !isAuthorized(request, adminToken)) {
    return NextResponse.json({ ok: false, error: "审核密钥不正确。" }, { status: 401 });
  }
  if (!apiKey) {
    return NextResponse.json({ ok: false, error: "尚未配置 SEREIN_DB_KEY。" }, { status: 503 });
  }

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "请求格式不正确。" }, { status: 400 });
  }

  const body = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : null;
  const kind = body?.kind === "reply" ? "reply" : "post";
  const id = typeof body?.id === "string" ? body.id.trim() : "";
  const status =
    body?.status === "approved" || body?.status === "rejected" || body?.status === "hidden"
      ? body.status
      : null;

  if (!id || !status) {
    return NextResponse.json({ ok: false, error: "缺少 id 或有效状态。" }, { status: 400 });
  }

  const table = kind === "reply" ? "community_replies" : "community_posts";
  const patchBody =
    kind === "reply" ? { status } : { status, updated_at: new Date().toISOString() };

  try {
    const res = await fetch(`${baseUrl}/${table}?id=eq.${encodeURIComponent(id)}`, {
      method: "PATCH",
      headers: {
        apikey: apiKey,
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        Prefer: "return=minimal",
      },
      body: JSON.stringify(patchBody),
    });
    if (!res.ok) {
      return NextResponse.json({ ok: false, error: "更新状态失败。" }, { status: 502 });
    }
    return NextResponse.json({ ok: true, kind, id, status }, { status: 200 });
  } catch {
    return NextResponse.json({ ok: false, error: "请求失败。" }, { status: 502 });
  }
}
