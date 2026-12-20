"use strict";

const { Pool } = require("pg");

let pool = null;
function getPool() {
  if (!pool) {
    pool = new Pool({
      connectionString: process.env.PG_CONNECTION_STRING,
      max: 3,
      ssl:
        process.env.PG_SSL === "false"
          ? false
          : { rejectUnauthorized: false },
    });
  }
  return pool;
}

function jsonResponse(statusCode, payload) {
  return {
    statusCode,
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify(payload),
  };
}

exports.main = async (event) => {
  const expectedSecret = process.env.CLOUDBASE_FN_SECRET?.trim();
  const headers = event?.headers || {};
  const providedSecret =
    headers["x-cloudbase-fn-secret"] || headers["X-Cloudbase-Fn-Secret"] || "";
  if (expectedSecret && providedSecret !== expectedSecret) {
    return jsonResponse(403, { ok: false, error: "无权调用该接口。" });
  }

  const client = await getPool().connect();
  try {
    const postsRes = await client.query(
      `SELECT id, author_id, author_name, identity_mode, topic, nature,
              title, body_paragraphs, context_tags, checkin_summary, media, created_at
         FROM community_posts
        WHERE status = 'approved'
        ORDER BY created_at DESC
        LIMIT 50`,
    );

    const postIds = postsRes.rows.map((row) => row.id);
    const repliesByPost = new Map();
    const reactionsByPost = new Map();

    if (postIds.length > 0) {
      const repliesRes = await client.query(
        `SELECT id, post_id, author_name, body, created_at
           FROM community_replies
          WHERE status = 'approved' AND post_id = ANY($1::text[])
          ORDER BY created_at ASC`,
        [postIds],
      );
      for (const reply of repliesRes.rows) {
        const list = repliesByPost.get(reply.post_id) || [];
        list.push({
          id: reply.id,
          author: reply.author_name,
          body: reply.body,
          timeLabel: new Date(reply.created_at).toLocaleDateString("zh-CN"),
        });
        repliesByPost.set(reply.post_id, list);
      }

      const reactionsRes = await client.query(
        `SELECT post_id, reaction_key, count
           FROM community_reactions
          WHERE post_id = ANY($1::text[])`,
        [postIds],
      );
      for (const item of reactionsRes.rows) {
        const rec = reactionsByPost.get(item.post_id) || {
          empathy: 0,
          authentic: 0,
          pace: 0,
        };
        rec[item.reaction_key] = Number(item.count) || 0;
        reactionsByPost.set(item.post_id, rec);
      }
    }

    const posts = postsRes.rows.map((row) => ({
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
  } catch {
    return jsonResponse(500, { ok: false, error: "读取社区动态失败。" });
  } finally {
    client.release();
  }
};
