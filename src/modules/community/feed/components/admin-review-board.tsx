"use client";

import { useState } from "react";
import { primaryButtonClass, quietLinkClass } from "@/shared/content/ui";

interface PendingPost {
  id: string;
  author_name: string;
  topic: string;
  nature: string;
  title: string;
  body_paragraphs: string[];
  created_at: string;
}

interface PendingReply {
  id: string;
  post_id: string;
  author_name: string;
  body: string;
  created_at: string;
}

export function AdminReviewBoard() {
  const [token, setToken] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [posts, setPosts] = useState<PendingPost[]>([]);
  const [replies, setReplies] = useState<PendingReply[]>([]);

  const loadQueue = async () => {
    if (!token.trim()) {
      setError("请先输入审核密钥。");
      return;
    }
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch("/api/community/review", {
        headers: { Authorization: `Bearer ${token.trim()}` },
        cache: "no-store",
      });
      const data = (await res.json().catch(() => null)) as {
        ok?: boolean;
        error?: string;
        posts?: PendingPost[];
        replies?: PendingReply[];
      } | null;
      if (!res.ok || !data?.ok) {
        setError(data?.error ?? "读取待审队列失败。");
        return;
      }
      setPosts(Array.isArray(data.posts) ? data.posts : []);
      setReplies(Array.isArray(data.replies) ? data.replies : []);
      setLoaded(true);
    } catch {
      setError("网络请求失败，请稍后重试。");
    } finally {
      setBusy(false);
    }
  };

  const moderate = async (
    kind: "post" | "reply",
    id: string,
    status: "approved" | "rejected",
  ) => {
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch("/api/community/review", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token.trim()}`,
        },
        body: JSON.stringify({ kind, id, status }),
      });
      const data = (await res.json().catch(() => null)) as {
        ok?: boolean;
        error?: string;
      } | null;
      if (!res.ok || !data?.ok) {
        setError(data?.error ?? "操作未成功。");
        return;
      }
      if (kind === "post") {
        setPosts((prev) => prev.filter((item) => item.id !== id));
      } else {
        setReplies((prev) => prev.filter((item) => item.id !== id));
      }
      setNotice(status === "approved" ? "已通过并公开展示。" : "已拒绝，不会公开展示。");
    } catch {
      setError("网络请求失败。");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mt-6 grid gap-6">
      <section className="rounded-2xl border border-line bg-surface p-5 shadow-soft sm:p-6">
        <label htmlFor="review-token" className="block text-sm font-semibold text-ink">
          审核密钥（`ADMIN_REVIEW_TOKEN`）
        </label>
        <div className="mt-2.5 flex flex-wrap items-center gap-3">
          <input
            id="review-token"
            type="password"
            value={token}
            onChange={(e) => setToken(e.target.value)}
            placeholder="输入部署环境变量中的审核密钥"
            className="min-h-11 min-w-0 flex-1 rounded-xl border border-line bg-canvas px-3.5 text-sm text-ink"
          />
          <button
            type="button"
            disabled={busy}
            onClick={() => void loadQueue()}
            className={primaryButtonClass}
          >
            {loaded ? "刷新队列" : "加载待审内容"}
          </button>
        </div>
        {error ? (
          <p role="alert" className="mt-3 rounded-xl bg-accent-soft px-3.5 py-2 text-sm text-ink">
            {error}
          </p>
        ) : null}
        {notice ? (
          <p role="status" className="mt-3 rounded-xl bg-mist px-3.5 py-2 text-sm text-primary">
            {notice}
          </p>
        ) : null}
      </section>

      {loaded ? (
        <>
          <section className="rounded-2xl border border-line bg-surface p-5 shadow-soft sm:p-6">
            <h2 className="font-sans text-lg font-semibold text-ink">
              待审帖子（{posts.length}）
            </h2>
            {posts.length === 0 ? (
              <p className="mt-2 text-sm text-ink-muted">当前没有待审帖子。</p>
            ) : (
              <ul className="mt-4 grid gap-4 p-0 list-none">
                {posts.map((post) => (
                  <li key={post.id} className="rounded-xl border border-line bg-canvas p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted">
                      <span>{post.author_name} · {post.topic} · {post.nature}</span>
                      <span>{new Date(post.created_at).toLocaleString("zh-CN")}</span>
                    </div>
                    <h3 className="mt-2 font-sans text-base font-semibold text-ink">
                      {post.title}
                    </h3>
                    <div className="mt-1.5 grid gap-1 text-sm leading-relaxed text-ink">
                      {(post.body_paragraphs ?? []).map((p, idx) => (
                        <p key={idx}>{p}</p>
                      ))}
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void moderate("post", post.id, "approved")}
                        className={primaryButtonClass}
                      >
                        通过公开
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void moderate("post", post.id, "rejected")}
                        className={quietLinkClass}
                      >
                        拒绝
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="rounded-2xl border border-line bg-surface p-5 shadow-soft sm:p-6">
            <h2 className="font-sans text-lg font-semibold text-ink">
              待审留言（{replies.length}）
            </h2>
            {replies.length === 0 ? (
              <p className="mt-2 text-sm text-ink-muted">当前没有待审留言。</p>
            ) : (
              <ul className="mt-4 grid gap-3 p-0 list-none">
                {replies.map((reply) => (
                  <li key={reply.id} className="rounded-xl border border-line bg-canvas p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted">
                      <span>{reply.author_name} → {reply.post_id}</span>
                      <span>{new Date(reply.created_at).toLocaleString("zh-CN")}</span>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-ink">{reply.body}</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void moderate("reply", reply.id, "approved")}
                        className={primaryButtonClass}
                      >
                        通过公开
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void moderate("reply", reply.id, "rejected")}
                        className={quietLinkClass}
                      >
                        拒绝
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      ) : null}
    </div>
  );
}
