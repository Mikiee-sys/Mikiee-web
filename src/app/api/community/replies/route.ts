import { NextResponse } from "next/server";

const DEFAULT_RDB_REST_URL =
  "https://serein-web-d3g2yi6qj2e7779f7.api.tcloudbasegateway.com/v1/rdb/rest";

function getRdbConfig() {
  const baseUrl = (process.env.SEREIN_DB_URL || DEFAULT_RDB_REST_URL).replace(/\/+$/, "");
  const apiKey = (process.env.SEREIN_DB_KEY || "").trim();
  return { baseUrl, apiKey };
}

export async function POST(request: Request) {
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "请求格式不正确。" }, { status: 400 });
  }

  const body = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : null;
  const postId = typeof body?.postId === "string" ? body.postId.trim().slice(0, 120) : "";
  const authorName =
    typeof body?.author === "string" && body.author.trim()
      ? body.author.trim().slice(0, 40)
      : "匿名同行者";
  const text = typeof body?.body === "string" ? body.body.trim().slice(0, 500) : "";

  if (!postId || !text) {
    return NextResponse.json({ ok: false, error: "请填写留言内容。" }, { status: 400 });
  }

  const { baseUrl, apiKey } = getRdbConfig();
  if (!apiKey) {
    return NextResponse.json({ ok: true, mode: "local", status: "session" }, { status: 200 });
  }

  try {
    const replyId = `reply-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const res = await fetch(`${baseUrl}/community_replies`, {
      method: "POST",
      headers: {
        apikey: apiKey,
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        Prefer: "return=minimal",
      },
      body: JSON.stringify({
        id: replyId,
        post_id: postId,
        author_name: authorName,
        body: text,
        status: "pending",
      }),
    });

    if (!res.ok) {
      return NextResponse.json({ ok: true, mode: "local", status: "session" }, { status: 200 });
    }

    return NextResponse.json(
      { ok: true, mode: "cloudbase", status: "pending", id: replyId },
      { status: 200 },
    );
  } catch {
    return NextResponse.json({ ok: true, mode: "local", status: "session" }, { status: 200 });
  }
}
