"use strict";

const DEFAULT_RDB_REST_URL =
  "https://serein-web-d3g2yi6qj2e7779f7.api.tcloudbasegateway.com/v1/rdb/rest";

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

function jsonResponse(statusCode, payload) {
  return {
    statusCode,
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify(payload),
  };
}

async function pgRestFetch(path) {
  const { baseUrl, apiKey } = getConfig();
  if (!apiKey) {
    throw new Error("missing_api_key");
  }
  const response = await fetch(`${baseUrl}/${path}`, {
    method: "GET",
    headers: {
      apikey: apiKey,
      Authorization: `Bearer ${apiKey}`,
      Accept: "application/json",
    },
  });
  if (!response.ok) {
    throw new Error(`pg_rest_${response.status}`);
  }
  return response.json();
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

  try {
    const postRows = await pgRestFetch(
      "community_posts?select=id,author_id,author_name,identity_mode,topic,nature,title,body_paragraphs,context_tags,checkin_summary,media,created_at&status=eq.approved&order=created_at.desc&limit=50",
    );

    const postIds = Array.isArray(postRows) ? postRows.map((row) => row.id) : [];
    const repliesByPost = new Map();
    const reactionsByPost = new Map();

    if (postIds.length > 0) {
      const inList = postIds.map((id) => encodeURIComponent(id)).join(",");
      const [replyRows, reactionRows] = await Promise.all([
        pgRestFetch(
          `community_replies?select=id,post_id,author_name,body,created_at&status=eq.approved&post_id=in.(${inList})&order=created_at.asc`,
        ),
        pgRestFetch(
          `community_reactions?select=post_id,reaction_key,count&post_id=in.(${inList})`,
        ),
      ]);

      for (const reply of Array.isArray(replyRows) ? replyRows : []) {
        const list = repliesByPost.get(reply.post_id) || [];
        list.push({
          id: reply.id,
          author: reply.author_name,
          body: reply.body,
          timeLabel: new Date(reply.created_at).toLocaleDateString("zh-CN"),
        });
        repliesByPost.set(reply.post_id, list);
      }

      for (const item of Array.isArray(reactionRows) ? reactionRows : []) {
        const rec = reactionsByPost.get(item.post_id) || {
          empathy: 0,
          authentic: 0,
          pace: 0,
        };
        rec[item.reaction_key] = Number(item.count) || 0;
        reactionsByPost.set(item.post_id, rec);
      }
    }

    const posts = (Array.isArray(postRows) ? postRows : []).map((row) => ({
      id: row.id,
      authorId: row.author_id || undefined,
      author: row.author_name,
      identityMode: row.identity_mode,
      topic: row.topic,
      nature: row.nature,
      title: row.title,
      body: Array.isArray(row.body_paragraphs) ? row.body_paragraphs : [],
      contextTags: Array.isArray(row.context_tags) ? row.context_tags : [],
      checkinSummary: row.checkin_summary || undefined,
      media: Array.isArray(row.media) ? row.media : [],
      timeLabel: new Date(row.created_at).toLocaleDateString("zh-CN"),
      reactions: reactionsByPost.get(row.id) || {
        empathy: 0,
        authentic: 0,
        pace: 0,
      },
      myReactions: [],
      replies: repliesByPost.get(row.id) || [],
    }));

    return jsonResponse(200, { ok: true, posts });
  } catch (err) {
    const rawCode = err instanceof Error ? err.message : "unknown_error";
    const safeCode = /^(missing_api_key|pg_rest_\d{3})$/.test(rawCode)
      ? rawCode
      : "runtime_error";
    return jsonResponse(500, {
      ok: false,
      error: "读取社区动态失败。",
      code: safeCode,
    });
  }
};
