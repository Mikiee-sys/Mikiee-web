"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useBadgeUnlock, useOpenPreview } from "@/modules/skin";
import { PrivacyBoundaryButton } from "@/shared/components/privacy-boundary-button";
import { SiteTopBar } from "@/shared/components/site-top-bar";
import { labels, primaryButtonClass, trackOpticalGlare } from "@/shared/content/ui";
import {
  COMMUNITY_PACT,
  REACTION_META,
  filterPosts,
  findCommunityAuthor,
  type CommunityPost,
} from "../lib/community";
import { CommunityDrawer } from "./community-drawer";
import {
  CommunityFloatingDock,
  type CommunityDrawerTab,
} from "./community-floating-dock";
import { useCommunitySession } from "./community-session";
import { StoryDetailModal } from "./story-detail-modal";
import { StoryMediaGrid } from "./story-media-grid";

const iconBtnClass =
  "optical-glass-btn inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-ink-muted hover:text-ink";
const iconBtnActiveClass =
  "inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full bg-mist px-3 py-1.5 text-xs font-semibold text-primary ring-1 ring-primary/35 shadow-[0_2px_10px_rgba(0,113,227,0.12),inset_0_1px_0_rgba(255,255,255,0.88)] backdrop-blur-xl transition-all duration-200 ease-[cubic-bezier(0.32,0.72,0,1)] active:scale-[0.95]";

function ReactionIcon({ kind, active }: { kind: "empathy" | "authentic" | "pace"; active: boolean }) {
  if (kind === "empathy") {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill={active ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-4"
      >
        <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
      </svg>
    );
  }
  if (kind === "authentic") {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill={active ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-4"
      >
        <path d="M12 3l2.6 5.9 6.4.6-4.8 4.2 1.4 6.3L12 16.8 6.4 20l1.4-6.3L3 9.5l6.4-.6z" />
      </svg>
    );
  }
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill={active ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-4"
    >
      <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
    </svg>
  );
}

function StoryCard({
  post,
  onOpenDetail,
}: {
  post: CommunityPost;
  onOpenDetail: (focusReply?: boolean) => void;
}) {
  const {
    followedAuthorIds,
    followerCounts,
    toggleFollow,
    toggleReaction,
  } = useCommunitySession();
  const { unlockBadge } = useBadgeUnlock();

  const authorProfile = !post.isMine
    ? findCommunityAuthor(post.authorId)
    : undefined;
  const isFollowing = authorProfile
    ? followedAuthorIds.includes(authorProfile.id)
    : false;
  const followerCount = authorProfile
    ? (followerCounts[authorProfile.id] ?? authorProfile.initialFollowers)
    : null;

  const fullText = post.body.join("\n");
  const isLong = post.body.length > 1 || fullText.length > 110;

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.98 }}
      transition={{ duration: 0.24, ease: [0.32, 0.72, 0, 1] }}
      data-post-id={post.id}
      role="button"
      tabIndex={0}
      aria-label={`查看「${post.title}」完整分享`}
      onClick={() => onOpenDetail(false)}
      onKeyDown={(e) => {
        if (e.target === e.currentTarget && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          onOpenDetail(false);
        }
      }}
      className="group min-w-0 cursor-pointer rounded-[24px] border border-black/[0.06] bg-surface/95 p-5 shadow-[0_1px_3px_rgba(0,0,0,0.03),0_6px_20px_rgba(0,0,0,0.03)] transition-all duration-200 ease-[cubic-bezier(0.32,0.72,0,1)] hover:border-line hover:bg-surface hover:shadow-[0_4px_24px_rgba(27,36,50,0.06)] sm:p-6"
    >
      {/* Author row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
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
                  <span className="ml-2 text-xs font-normal text-ink-muted tabular-nums">
                    粉丝 {followerCount}
                  </span>
                </p>
                <p className="text-xs text-ink-muted">{post.timeLabel}</p>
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
                ) : (
                  <span className="ml-2 rounded-full bg-cream px-2 py-0.5 text-[11px] font-normal text-ink-muted ring-1 ring-line">
                    匿名
                  </span>
                )}
              </p>
              <p className="text-xs text-ink-muted">{post.timeLabel}</p>
            </div>
          )}
        </div>

        {authorProfile ? (
          <button
            type="button"
            aria-pressed={isFollowing}
            onPointerMove={trackOpticalGlare}
            onClick={(e) => {
              e.stopPropagation();
              toggleFollow(authorProfile.id);
            }}
            className={isFollowing ? iconBtnClass : iconBtnActiveClass}
          >
            <span>{isFollowing ? "已关注" : "+ 关注"}</span>
          </button>
        ) : null}
      </div>

      {/* Title + compact 3-line preview */}
      <h3 className="mt-3.5 break-words font-sans text-lg font-semibold leading-snug tracking-[-0.015em] text-ink transition-colors group-hover:text-primary sm:text-[1.2rem]">
        {post.title}
      </h3>

      {post.checkinSummary ? (
        <p className="mt-2.5 inline-flex max-w-full items-center truncate rounded-full bg-cream px-3 py-1 text-xs font-medium text-ink-muted ring-1 ring-line">
          {post.checkinSummary}
        </p>
      ) : null}

      <p className="mt-2.5 line-clamp-3 break-words text-[0.9375rem] leading-7 text-ink/90">
        {fullText}
      </p>

      {isLong ? (
        <span className="mt-1.5 inline-block text-xs font-medium text-primary group-hover:underline">
          查看完整分享
        </span>
      ) : null}

      {/* X-style media grid */}
      {post.media && post.media.length > 0 ? (
        <StoryMediaGrid media={post.media} compact />
      ) : null}

      {/* Minimal single-line action bar (no repeated rule copy!) */}
      <div
        className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-black/[0.05] pt-3.5"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          role="group"
          aria-label="同行温和回应"
          className="flex flex-wrap items-center gap-1.5"
        >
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
                className={active ? iconBtnActiveClass : iconBtnClass}
              >
                <ReactionIcon kind={reaction.key} active={active} />
                {count > 0 ? <span className="tabular-nums">{count}</span> : null}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          aria-label={`查看留言，共 ${post.replies.length} 条`}
          title="留言"
          onPointerMove={trackOpticalGlare}
          onClick={() => onOpenDetail(true)}
          className={iconBtnClass}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.75}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="size-4"
          >
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
          </svg>
          <span className="tabular-nums">{post.replies.length}</span>
        </button>
      </div>
    </motion.article>
  );
}

export function CommunityBoard() {
  const {
    posts,
    cloudConfigured,
    comfortOnly,
    authorFilter,
    followedAuthorIds,
    setComfortOnly,
    selectAuthorFilter,
  } = useCommunitySession();

  const [pactOpen, setPactOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerTab, setDrawerTab] = useState<CommunityDrawerTab>("compose");
  const [publishedNotice, setPublishedNotice] = useState<string | null>(null);
  const [feedScope, setFeedScope] = useState<"all" | "following">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [detailState, setDetailState] = useState<{
    postId: string;
    focusReply: boolean;
  } | null>(null);
  const openPreview = useOpenPreview();

  const feedHeadingRef = useRef<HTMLHeadingElement>(null);

  const visiblePosts = useMemo(() => {
    const base = filterPosts(posts, comfortOnly, authorFilter);
    const scoped =
      feedScope === "following"
        ? base.filter(
            (p) =>
              p.isMine ||
              (p.authorId ? followedAuthorIds.includes(p.authorId) : false),
          )
        : base;
    const q = searchQuery.trim().toLowerCase();
    if (!q) return scoped;
    return scoped.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.author.toLowerCase().includes(q) ||
        p.body.some((line) => line.toLowerCase().includes(q)),
    );
  }, [posts, comfortOnly, authorFilter, feedScope, followedAuthorIds, searchQuery]);

  const activeAuthorProfile = findCommunityAuthor(authorFilter);
  const activeDetailPost = detailState
    ? posts.find((p) => p.id === detailState.postId) ?? null
    : null;

  function handleSelectDockTab(tab: CommunityDrawerTab) {
    if (drawerOpen && drawerTab === tab) {
      setDrawerOpen(false);
      return;
    }
    setDrawerTab(tab);
    setDrawerOpen(true);
    if (tab === "compose") {
      setPublishedNotice(null);
    }
  }

  function handlePublished(notice: string) {
    setPublishedNotice(notice);
    requestAnimationFrame(() => {
      feedHeadingRef.current?.focus();
    });
  }

  return (
    <>
      <a className="skip-link" href="#community-main">
        {labels.skip}
      </a>
      <SiteTopBar activeNav="community" backHref="/" />

      <main
        id="community-main"
        tabIndex={-1}
        className="apple-enter mx-auto w-full max-w-6xl px-5 pt-7 pb-28 sm:px-8 lg:px-10"
      >
        {/* Compact hero header + small foldable Pact card */}
        <section
          aria-labelledby="community-heading"
          className="flex flex-wrap items-start justify-between gap-4"
        >
          <div className="min-w-0">
            <p className="text-xs font-semibold tracking-wide text-primary">
              无焦虑互助社区 · 按时间平静呈现
            </p>
            <h1
              id="community-heading"
              ref={feedHeadingRef}
              tabIndex={-1}
              className="mt-1 font-sans text-[clamp(1.65rem,3.2vw,2.25rem)] font-semibold leading-snug tracking-[-0.025em] text-ink outline-none"
            >
              真实比完美更有价值
            </h1>
            {cloudConfigured ? (
              <p className="mt-1.5 text-xs text-ink-muted">
                已接入云端内测社区，投稿经温和审核后展示；不设热榜或容貌评分。
              </p>
            ) : null}
          </div>

          {/* Small foldable Pact Card */}
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <button
              type="button"
              aria-expanded={pactOpen}
              onPointerMove={trackOpticalGlare}
              onClick={() => setPactOpen((prev) => !prev)}
              className="optical-glass-btn inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-2xl px-4 py-2 text-xs font-medium text-ink"
            >
              <span className="size-1.5 rounded-full bg-primary" />
              <span>{pactOpen ? "收起温和公约" : "社区温和公约"}</span>
            </button>
            <button
              type="button"
              onPointerMove={trackOpticalGlare}
              onClick={openPreview}
              className="optical-glass-btn inline-flex min-h-10 cursor-pointer items-center rounded-2xl px-3.5 py-2 text-xs font-medium text-ink-muted hover:text-ink"
            >
              <span>隐私说明</span>
            </button>
          </div>
        </section>

        {/* Animated expandable Pact mini-card */}
        <AnimatePresence initial={false}>
          {pactOpen ? (
            <motion.section
              aria-label="社区温和公约"
              initial={{ opacity: 0, height: 0, marginTop: 0 }}
              animate={{ opacity: 1, height: "auto", marginTop: 16 }}
              exit={{ opacity: 0, height: 0, marginTop: 0 }}
              transition={{ duration: 0.28, ease: [0.32, 0.72, 0, 1] }}
              className="overflow-hidden"
            >
              <div className="rounded-2xl border border-black/[0.06] bg-surface/90 p-5 shadow-soft backdrop-blur-xl">
                <ol className="grid gap-3 p-0 list-none sm:grid-cols-3">
                  {COMMUNITY_PACT.map((rule, index) => (
                    <li
                      key={rule.title}
                      className="rounded-xl bg-cream/90 p-3.5 ring-1 ring-line/80"
                    >
                      <div className="flex items-center gap-2">
                        <span className="inline-grid size-6 shrink-0 place-items-center rounded-full bg-mist text-xs font-semibold tabular-nums text-primary">
                          0{index + 1}
                        </span>
                        <p className="text-sm font-semibold text-ink">
                          {rule.title}
                        </p>
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
                        {rule.detail}
                      </p>
                    </li>
                  ))}
                </ol>
              </div>
            </motion.section>
          ) : null}
        </AnimatePresence>

        {/* Sticky Apple Glass Filter / Search / Compose Toolbar */}
        <div className="sticky top-[4.65rem] z-30 mt-5 rounded-2xl border border-white/70 bg-surface/70 p-2.5 shadow-[0_6px_24px_rgba(27,36,50,0.06),inset_0_1px_0_rgba(255,255,255,0.88)] backdrop-blur-2xl backdrop-saturate-180">
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Segmented Scope Toggle with layoutId spring capsule */}
            <div
              role="tablist"
              aria-label="筛选动态范围"
              className="relative inline-flex items-center rounded-full bg-black/[0.045] p-1"
            >
              {(
                [
                  { id: "all", label: "全部" },
                  { id: "following", label: "已关注" },
                ] as const
              ).map((tab) => {
                const active = feedScope === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setFeedScope(tab.id)}
                    className={`relative inline-flex min-h-8 cursor-pointer items-center justify-center rounded-full px-3.5 text-xs font-medium transition-colors ${
                      active ? "font-semibold text-ink" : "text-ink-muted hover:text-ink"
                    }`}
                  >
                    {active ? (
                      <motion.span
                        layoutId="community-feed-scope"
                        transition={{ type: "spring", stiffness: 420, damping: 32, mass: 0.7 }}
                        className="pointer-events-none absolute inset-0 rounded-full bg-surface shadow-[0_1px_4px_rgba(0,0,0,0.08)] ring-1 ring-black/[0.04]"
                      />
                    ) : null}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Frosted glass search input */}
            <div className="relative min-w-[200px] flex-1">
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.75}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink-muted"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="搜索标题、关键词或作者…"
                aria-label="搜索社区分享"
                className="min-h-9 w-full rounded-full border border-black/[0.06] bg-white/75 pr-9 pl-9 text-sm text-ink shadow-[inset_0_1px_2px_rgba(0,0,0,0.03)] backdrop-blur-md placeholder:text-ink-muted/75 focus:border-primary/40 focus:bg-surface focus:outline-none"
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="清空搜索"
                  className="absolute top-1/2 right-2.5 grid size-5 -translate-y-1/2 cursor-pointer place-items-center rounded-full bg-black/[0.08] text-xs text-ink-muted hover:bg-black/[0.14] hover:text-ink"
                >
                  ×
                </button>
              ) : null}
            </div>

            {/* Comfort toggle */}
            <button
              type="button"
              aria-pressed={comfortOnly}
              onPointerMove={trackOpticalGlare}
              onClick={() => setComfortOnly(!comfortOnly)}
              className={comfortOnly ? iconBtnActiveClass : iconBtnClass}
            >
              <span>{comfortOnly ? "已隐藏恢复进展" : "隐藏恢复进展"}</span>
            </button>

            {/* Primary compose CTA right inside the toolbar */}
            <button
              type="button"
              onClick={() => handleSelectDockTab("compose")}
              className={`${primaryButtonClass} min-h-9 px-4 py-1.5 text-sm`}
            >
              + 写经历
            </button>
          </div>
        </div>

        {publishedNotice ? (
          <div
            role="status"
            className="mt-4 rounded-2xl bg-mist px-4 py-3 text-sm font-medium text-primary ring-1 ring-primary/20"
          >
            {publishedNotice}
          </div>
        ) : null}

        {activeAuthorProfile ? (
          <div
            role="status"
            className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-mist px-4 py-2.5 text-sm font-medium text-primary ring-1 ring-primary/20"
          >
            <span>当前仅看：{activeAuthorProfile.displayName} 的分享</span>
            <button
              type="button"
              onPointerMove={trackOpticalGlare}
              onClick={() => selectAuthorFilter(null)}
              className={iconBtnClass}
            >
              <span>恢复全部</span>
            </button>
          </div>
        ) : null}

        {/* X-style compact feed */}
        <section aria-label="同行者的真实记录" className="mt-5">
          <div className="grid gap-4">
            <AnimatePresence mode="popLayout">
              {visiblePosts.length > 0 ? (
                visiblePosts.map((post) => (
                  <StoryCard
                    key={post.id}
                    post={post}
                    onOpenDetail={(focusReply = false) =>
                      setDetailState({ postId: post.id, focusReply })
                    }
                  />
                ))
              ) : (
                <motion.div
                  key="empty-feed"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="rounded-[24px] border border-dashed border-line bg-surface/75 px-6 py-14 text-center"
                >
                  <p className="text-base font-semibold text-ink">
                    {searchQuery
                      ? "没有找到符合条件的分享"
                      : feedScope === "following"
                        ? "你还没有关注同行者"
                        : "这里还安静着，等第一篇真实分享"}
                  </p>
                  <p className="mt-1.5 text-sm text-ink-muted">
                    {searchQuery
                      ? "试试换个关键词，或者由你来写下第一篇。"
                      : feedScope === "following"
                        ? "切回「全部」逛逛吧。"
                        : "无论是踩坑、停滞期，还是今天的微小感受，都可以坦然写下。"}
                  </p>
                  <div className="mt-5 flex flex-wrap justify-center gap-2.5">
                    {searchQuery || feedScope === "following" || comfortOnly ? (
                      <button
                        type="button"
                        onPointerMove={trackOpticalGlare}
                        onClick={() => {
                          setSearchQuery("");
                          setFeedScope("all");
                          setComfortOnly(false);
                        }}
                        className={iconBtnClass}
                      >
                        <span>清空筛选</span>
                      </button>
                    ) : null}
                    <button
                      type="button"
                      onClick={() => handleSelectDockTab("compose")}
                      className={primaryButtonClass}
                    >
                      + 写下我的经历
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </section>
      </main>

      <CommunityFloatingDock
        open={drawerOpen}
        activeTab={drawerTab}
        onSelectTab={handleSelectDockTab}
      />

      <CommunityDrawer
        open={drawerOpen}
        activeTab={drawerTab}
        onTabChange={setDrawerTab}
        onClose={() => setDrawerOpen(false)}
        onPublished={handlePublished}
      />

      {typeof document !== "undefined"
        ? createPortal(
            <AnimatePresence>
              {activeDetailPost ? (
                <StoryDetailModal
                  key={activeDetailPost.id}
                  post={activeDetailPost}
                  focusReply={detailState?.focusReply ?? false}
                  onClose={() => setDetailState(null)}
                />
              ) : null}
            </AnimatePresence>,
            document.body,
          )
        : null}

      <footer className="mt-10 border-t border-line px-5 py-8 pb-[max(2rem,env(safe-area-inset-bottom))] sm:px-8">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-5">
            <Link
              href="/"
              className="inline-flex min-h-11 items-center font-medium text-primary hover:underline"
            >
              返回
            </Link>
            <PrivacyBoundaryButton />
          </div>
          <p className="text-sm font-medium text-ink-muted">
            真正的改变始于理解，而不是焦虑。
          </p>
        </div>
      </footer>
    </>
  );
}
