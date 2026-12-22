import { NextResponse } from "next/server";

const DEFAULT_RDB_REST_URL =
  "https://serein-web-d3g2yi6qj2e7779f7.api.tcloudbasegateway.com/v1/rdb/rest";
const ALLOWED_KEYS = new Set(["empathy", "authentic", "pace"]);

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
  const reactionKey = typeof body?.reactionKey === "string" ? body.reactionKey : "";
  const delta = body?.delta === -1 ? -1 : 1;

  if (!postId || !ALLOWED_KEYS.has(reactionKey)) {
    return NextResponse.json({ ok: false, error: "参数无效。" }, { status: 400 });
  }

  const { baseUrl, apiKey } = getRdbConfig();
  if (!apiKey) {
    return NextResponse.json({ ok: true, mode: "local" }, { status: 200 });
  }

  try {
    const headers = {
      apikey: apiKey,
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      Accept: "application/json",
    };
    const getRes = await fetch(
      `${baseUrl}/community_reactions?select=count&post_id=eq.${encodeURIComponent(postId)}&reaction_key=eq.${encodeURIComponent(reactionKey)}&limit=1`,
      { headers, cache: "no-store" },
    );
    if (!getRes.ok) {
      return NextResponse.json({ ok: true, mode: "local" }, { status: 200 });
    }
    const rows = (await getRes.json()) as { count?: number }[];
    const currentCount = Number(rows?.[0]?.count ?? 0);
    const nextCount = Math.max(0, currentCount + delta);

    if (rows.length > 0) {
      await fetch(
        `${baseUrl}/community_reactions?post_id=eq.${encodeURIComponent(postId)}&reaction_key=eq.${encodeURIComponent(reactionKey)}`,
        {
          method: "PATCH",
          headers: { ...headers, Prefer: "return=minimal" },
          body: JSON.stringify({ count: nextCount }),
        },
      );
    } else {
      await fetch(`${baseUrl}/community_reactions`, {
        method: "POST",
        headers: { ...headers, Prefer: "return=minimal" },
        body: JSON.stringify({
          post_id: postId,
          reaction_key: reactionKey,
          count: Math.max(0, delta),
        }),
      });
    }

    return NextResponse.json({ ok: true, mode: "cloudbase", count: nextCount }, { status: 200 });
  } catch {
    return NextResponse.json({ ok: true, mode: "local" }, { status: 200 });
  }
}
