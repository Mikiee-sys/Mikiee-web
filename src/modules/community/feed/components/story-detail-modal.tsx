"use client";

import { motion } from "motion/react";
import { useEffect, useId, useRef, useState } from "react";
import { useBadgeUnlock } from "@/modules/skin";
import { primaryButtonClass, trackOpticalGlare } from "@/shared/content/ui";
import {
  NATURE_META,
  QUICK_REPLIES,
  REACTION_META,
  findCommunityAuthor,
  type CommunityPost,
} from "../lib/community";
import { useCommunitySession } from "./community-session";
import { StoryMediaGrid } from "./story-media-grid";

const glassChipClass =
  "optical-glass-btn inline-flex min-h-9 cursor-pointer items-center justify-center rounded-full px-3.5 py-1.5 text-sm font-medium text-ink";
const glassChipActiveClass =
  "inline-flex min-h-9 cursor-pointer items-center justify-center rounded-full bg-mist px-3.5 py-1.5 text-sm font-semibold text-primary ring-1 ring-primary/35 shadow-[0_2px_10px_rgba(0,113,227,0.12),inset_0_1px_0_rgba(255,255,255,0.88)] transition-all duration-200 active:scale-[0.96]";

export function StoryDetailModal({
  post,
  focusReply = false,
  onClose,
}: {
  post: CommunityPost;
  focusReply?: boolean;
  onClose: () => void;
}) {
  const {
    followedAuthorIds,
    followerCounts,
    toggleFollow,
    toggleReaction,
    deleteMyPost,
    addReply,
    deleteMyReply,
  } = useCommunitySession();
  const { unlockBadge } = useBadgeUnlock();

  const [replyAuthor, setReplyAuthor] = useState("");
  const [replyBody, setReplyBody] = useState("");
  const [replyError, setReplyError] = useState("");
  const replyTextareaRef = useRef<HTMLTextAreaElement>(null);
  const replyInputId = useId();
  const replyNickId = useId();

  const natureInfo = NATURE_META[post.nature];
  const authorProfile = !post.isMine
    ? findCommunityAuthor(post.authorId)
    : undefined;
  const isFollowing = authorProfile
    ? followedAuthorIds.includes(authorProfile.id)
    : false;
  const followerCount = authorProfile
    ? (followerCounts[authorProfile.id] ?? authorProfile.initialFollowers)
    : null;

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    if (focusReply) {
      requestAnimationFrame(() => replyTextareaRef.current?.focus());
    }
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [focusReply, onClose]);

  function submitReply() {
    if (!replyBody.trim()) {
      setReplyError("请先写下一句温和的回应，或点选上方快捷语。");
      return;
    }
    addReply(post.id, replyAuthor, replyBody);
    unlockBadge("first-reply");
    setReplyBody("");
    setReplyError("");
  }

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={post.title}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.22, ease: [0.32, 0.72, 0, 1] }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto bg-canvas/75 p-4 backdrop-blur-2xl backdrop-saturate-150 sm:items-center sm:p-8"
    >
      <motion.article
        initial={{ opacity: 0, scale: 0.96, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.97, y: 10 }}
        transition={{ type: "spring", stiffness: 360, damping: 32, mass: 0.8 }}
        className="relative my-auto flex max-h-[calc(100vh-3rem)] w-full max-w-3xl flex-col overflow-hidden rounded-[28px] border border-black/[0.06] bg-surface/95 shadow-[0_28px_80px_rgba(29,29,31,0.16),inset_0_1px_0_rgba(255,255,255,0.92)]"
      >
        {/* Sticky modal header */}
        <header className="flex shrink-0 items-center justify-between gap-3 border-b border-black/[0.06] bg-surface/85 px-6 py-4 backdrop-blur-xl sm:px-8">
          <div className="flex min-w-0 items-center gap-2.5">
            {authorProfile ? (
              <>
                <span
                  aria-hidden="true"
                  className="grid size-9 shrink-0 place-items-center rounded-full bg-chip text-sm font-semibold text-primary"
                >
                  {authorProfile.initial}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-ink">
                    {post.author}
                  </p>
                  <p className="text-xs text-ink-muted tabular-nums">
                    {post.timeLabel} · 粉丝 {followerCount}
                  </p>
                </div>
              </>
            ) : (
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-ink">
                  {post.author}
                  {post.isMine ? (
                    <span className="ml-2 rounded-full bg-mist px-2 py-0.5 text-[11px] font-medium text-primary">
                      我的分享
                    </span>
                  ) : null}
                </p>
                <p className="text-xs text-ink-muted">{post.timeLabel}</p>
              </div>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {authorProfile ? (
              <button
                type="button"
                aria-pressed={isFollowing}
                onPointerMove={trackOpticalGlare}
                onClick={() => toggleFollow(authorProfile.id)}
                className={isFollowing ? glassChipClass : glassChipActiveClass}
              >
                <span>{isFollowing ? "已关注" : "+ 关注"}</span>
              </button>
            ) : null}
            <button
              type="button"
              onClick={onClose}
              aria-label="关闭详情"
              className="optical-glass-orb grid size-9 cursor-pointer place-items-center text-lg text-ink-muted hover:text-ink"
            >
              <span>×</span>
            </button>
          </div>
        </header>

        {/* Scrollable body */}
        <div className="overflow-y-auto px-6 py-6 sm:px-8 sm:py-7">
          <h2 className="font-sans text-xl font-semibold leading-snug tracking-[-0.02em] text-ink sm:text-2xl">
            {post.title}
          </h2>

          {post.checkinSummary ? (
            <p className="mt-4 rounded-2xl bg-cream px-4 py-3 text-sm font-medium leading-relaxed text-ink ring-1 ring-line">
              {post.checkinSummary}
            </p>
          ) : null}

          <div className="mt-5 space-y-4">
            {post.body.map((paragraph, idx) => (
              <p
                key={`${post.id}-full-p-${idx}`}
                className="break-words text-[0.96875rem] leading-8 text-ink"
              >
                {paragraph}
              </p>
            ))}
          </div>

          {post.media && post.media.length > 0 ? (
            <StoryMediaGrid media={post.media} />
          ) : null}

          {natureInfo.boundaryNote ? (
            <p className="mt-5 rounded-2xl bg-mist/65 px-4 py-3 text-xs leading-relaxed text-primary">
              {natureInfo.boundaryNote}
            </p>
          ) : null}

          {/* Reactions */}
          <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-black/[0.06] pt-5">
            {REACTION_META.map((reaction) => {
              const active = post.myReactions.includes(reaction.key);
              const count = post.reactions[reaction.key];
              return (
                <button
                  key={reaction.key}
                  type="button"
                  aria-pressed={active}
                  aria-label={active ? reaction.activeLabel : reaction.label}
                  title={reaction.label}
                  onPointerMove={trackOpticalGlare}
                  onClick={() => {
                    toggleReaction(post.id, reaction.key);
                    if (!active) unlockBadge("community-warmth");
                  }}
                  className={active ? glassChipActiveClass : glassChipClass}
                >
                  <span className="inline-flex items-center gap-1.5 tabular-nums">
                    {reaction.key === "empathy" ? (
                      <svg aria-hidden="true" viewBox="0 0 24 24" fill={active ? "currentColor" : "none"} stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" className="size-4">
                        <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
                      </svg>
                    ) : reaction.key === "authentic" ? (
                      <svg aria-hidden="true" viewBox="0 0 24 24" fill={active ? "currentColor" : "none"} stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" className="size-4">
                        <path d="M12 3l2.6 5.9 6.4.6-4.8 4.2 1.4 6.3L12 16.8 6.4 20l1.4-6.3L3 9.5l6.4-.6z" />
                      </svg>
                    ) : (
                      <svg aria-hidden="true" viewBox="0 0 24 24" fill={active ? "currentColor" : "none"} stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" className="size-4">
                        <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
                      </svg>
                    )}
                    {count > 0 ? count : null}
                  </span>
                </button>
              );
            })}
            {post.isMine ? (
              <button
                type="button"
                onPointerMove={trackOpticalGlare}
                onClick={() => {
                  deleteMyPost(post.id);
                  onClose();
                }}
                className={`${glassChipClass} ml-auto text-ink-muted hover:text-ink`}
              >
                <span>撤回分享</span>
              </button>
            ) : null}
          </div>

          {/* Replies */}
          <section className="mt-6 border-t border-black/[0.06] pt-5">
            <h3 className="font-sans text-sm font-semibold text-ink">
              同行留言（<span className="tabular-nums">{post.replies.length}</span>）
            </h3>

            {post.replies.length > 0 ? (
              <ul className="mt-3 space-y-2.5 p-0 list-none">
                {post.replies.map((reply) => (
                  <li
                    key={reply.id}
                    className="rounded-2xl bg-cream/85 px-4 py-3 ring-1 ring-line/80"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-primary">
                        {reply.author}
                      </span>
                      <div className="flex items-center gap-2.5">
                        <span className="text-xs text-ink-muted">
                          {reply.timeLabel}
                        </span>
                        {reply.isMine ? (
                          <button
                            type="button"
                            onClick={() => deleteMyReply(post.id, reply.id)}
                            className="cursor-pointer text-xs font-medium text-primary underline underline-offset-2"
                          >
                            删除
                          </button>
                        ) : null}
                      </div>
                    </div>
                    <p className="mt-1.5 break-words text-sm leading-relaxed text-ink">
                      {reply.body}
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2.5 text-sm text-ink-muted">
                还没有留言，留一句温和的陪伴吧。
              </p>
            )}

            {/* Reply composer */}
            <div className="mt-5 rounded-2xl bg-cream/70 p-4 ring-1 ring-line/80">
              <div className="flex flex-wrap gap-1.5">
                {QUICK_REPLIES.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onPointerMove={trackOpticalGlare}
                    onClick={() => {
                      setReplyBody(preset);
                      setReplyError("");
                    }}
                    className="optical-glass-btn inline-flex min-h-8 cursor-pointer items-center px-3 py-1 text-xs font-medium text-ink"
                  >
                    <span>{preset}</span>
                  </button>
                ))}
              </div>

              <div className="mt-3 grid gap-2.5 sm:grid-cols-[180px_1fr]">
                <div>
                  <label htmlFor={replyNickId} className="sr-only">
                    署名（选填）
                  </label>
                  <input
                    id={replyNickId}
                    type="text"
                    maxLength={20}
                    value={replyAuthor}
                    onChange={(e) => setReplyAuthor(e.target.value)}
                    placeholder="署名（选填）"
                    className="min-h-10 w-full rounded-xl border border-line bg-surface px-3 text-sm text-ink placeholder:text-ink-muted/70 focus:border-primary focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor={replyInputId} className="sr-only">
                    温和回应内容
                  </label>
                  <textarea
                    ref={replyTextareaRef}
                    id={replyInputId}
                    rows={2}
                    maxLength={300}
                    value={replyBody}
                    onChange={(e) => {
                      setReplyBody(e.target.value);
                      if (replyError) setReplyError("");
                    }}
                    placeholder="写下一句理解、陪伴或你的体会……"
                    className="w-full resize-none rounded-xl border border-line bg-surface px-3 py-2 text-sm leading-relaxed text-ink placeholder:text-ink-muted/70 focus:border-primary focus:outline-none"
                  />
                </div>
              </div>

              {replyError ? (
                <p role="alert" className="mt-2 text-xs font-medium text-primary">
                  {replyError}
                </p>
              ) : null}

              <div className="mt-3 flex items-center justify-between gap-3">
                <p className="text-[11px] text-ink-muted">
                  倾听与共情，不评判外貌或推荐处方药。
                </p>
                <button
                  type="button"
                  onClick={submitReply}
                  className={primaryButtonClass}
                >
                  发出留言
                </button>
              </div>
            </div>
          </section>
        </div>
      </motion.article>
    </motion.div>
  );
}
