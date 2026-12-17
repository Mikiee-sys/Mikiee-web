"use client";

import Link from "next/link";
import { useId, useMemo, useRef, useState } from "react";
import {
  MOOD_LABEL,
  useCheckinSession,
  type CheckinRecord,
} from "@/modules/daily";
import { OpenPreviewButton } from "@/modules/skin";
import { SiteFooter, SiteHeader } from "@/shared/components/site-shell";
import { useCommunitySession } from "./community-session";
import {
  CommunityFloatingDock,
  type CommunityDrawerTab,
} from "./community-floating-dock";
import { CommunityDrawer } from "./community-drawer";
import {
  COMMUNITY_PACT,
  NATURE_META,
  QUICK_REPLIES,
  REACTION_META,
  TOPIC_ITEMS,
  filterPosts,
  findCommunityAuthor,
  type CommunityPost,
} from "../lib/community";

const chipClass =
  "inline-flex min-h-11 cursor-pointer items-center rounded-full border border-line bg-surface px-4 py-2 text-left text-sm leading-snug text-ink shadow-soft transition-colors hover:border-primary/50";
const chipSelectedClass =
  "inline-flex min-h-11 cursor-pointer items-center rounded-full border border-primary bg-mist px-4 py-2 text-left text-sm font-bold leading-snug text-primary shadow-soft";

function StoryCard({ post }: { post: CommunityPost }) {
  const {
    followedAuthorIds,
    followerCounts,
    toggleFollow,
    toggleReaction,
    deleteMyPost,
    addReply,
    deleteMyReply,
  } = useCommunitySession();
  const [replyOpen, setReplyOpen] = useState(false);
  const [replyAuthor, setReplyAuthor] = useState("");
  const [replyBody, setReplyBody] = useState("");
  const [replyError, setReplyError] = useState("");
  const replyInputId = useId();
  const replyNickId = useId();

  const topicLabel =
    TOPIC_ITEMS.find((item) => item.id === post.topic)?.label ?? "真实经历";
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

  function submitReply() {
    if (!replyBody.trim()) {
      setReplyError("请先写下一句温和的回应，或点选上方的快捷同行语。");
      return;
    }
    addReply(post.id, replyAuthor, replyBody);
    setReplyBody("");
    setReplyError("");
    setReplyOpen(true);
  }

  return (
    <article
      data-post-id={post.id}
      className="min-w-0 rounded-lg border border-line bg-paper p-5 sm:p-7"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-chip px-3 py-1 text-sm font-bold text-purple">
            {topicLabel}
          </span>
          <span className="rounded-full border border-line bg-cream px-3 py-1 text-sm font-bold text-ink">
            {natureInfo.label}
          </span>
        </div>
        <span className="text-sm font-bold text-ink">{post.timeLabel}</span>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 flex-wrap items-center gap-2.5">
          {authorProfile ? (
            <>
              <span
                aria-hidden="true"
                className="grid size-8 shrink-0 place-items-center rounded-full bg-chip text-sm font-bold text-purple"
              >
                {authorProfile.initial}
              </span>
              <p className="text-sm font-bold text-purple">
                {post.author}
                <span className="ml-2 font-normal text-ink">
                  · 粉丝 {followerCount}
                </span>
              </p>
            </>
          ) : post.isMine ? (
            <>
              <p className="text-sm font-bold text-purple">
                分享者：{post.author}
              </p>
              <span className="rounded-full bg-chip px-2.5 py-0.5 text-xs font-bold text-purple">
                我的本次分享
              </span>
            </>
          ) : (
            <>
              <p className="text-sm font-bold text-purple">
                分享者：{post.author}
              </p>
              <span className="rounded-full border border-line bg-cream px-2.5 py-0.5 text-xs font-bold text-ink">
                匿名分享
              </span>
            </>
          )}
        </div>

        {authorProfile ? (
          <button
            type="button"
            aria-pressed={isFollowing}
            onClick={() => toggleFollow(authorProfile.id)}
            className={
              isFollowing
                ? "inline-flex min-h-9 cursor-pointer items-center rounded-md border border-line bg-cream px-3 text-sm font-bold text-ink hover:border-purple hover:text-purple"
                : "inline-flex min-h-9 cursor-pointer items-center rounded-md border border-purple bg-paper px-3 text-sm font-bold text-purple hover:bg-chip"
            }
          >
            {isFollowing ? "已关注" : "+ 关注"}
          </button>
        ) : null}
      </div>

      <h3 className="mt-3 break-words text-[clamp(1.25rem,2.4vw,1.55rem)] leading-snug">
        {post.title}
      </h3>

      {post.contextTags.length > 0 ? (
        <ul
          aria-label="阶段与状态标签"
          className="mt-3 flex flex-wrap gap-2 p-0 list-none"
        >
          {post.contextTags.map((tag) => (
            <li
              key={tag}
              className="rounded-md bg-cream px-2.5 py-1 text-sm font-bold text-ink"
            >
              # {tag}
            </li>
          ))}
        </ul>
      ) : null}

      {post.checkinSummary ? (
        <p className="mt-4 rounded-md border-l-4 border-l-yellow bg-cream px-4 py-2.5 text-base font-bold leading-relaxed text-ink">
          {post.checkinSummary}
        </p>
      ) : null}

      <div className="mt-4 space-y-4">
        {post.body.map((paragraph, idx) => (
          <p
            key={`${post.id}-p-${idx}`}
            className="break-words text-base leading-8 text-ink sm:text-[1.0625rem]"
          >
            {paragraph}
          </p>
        ))}
      </div>

      {natureInfo.boundaryNote ? (
        <p className="mt-5 rounded-md bg-chip px-4 py-3 text-sm font-bold leading-relaxed text-purple">
          {natureInfo.boundaryNote}
        </p>
      ) : null}

      <div className="mt-6 border-t border-line pt-4">
        <p className="text-sm font-bold text-ink">
          温和回应（不计热度排名，只传达「有人在听」）：
        </p>
        <div
          role="group"
          aria-label="同行温和回应"
          className="mt-2.5 flex flex-wrap gap-2"
        >
          {REACTION_META.map((reaction) => {
            const active = post.myReactions.includes(reaction.key);
            const count = post.reactions[reaction.key];
            return (
              <button
                key={reaction.key}
                type="button"
                aria-pressed={active}
                onClick={() => toggleReaction(post.id, reaction.key)}
                className={active ? chipSelectedClass : chipClass}
              >
                <span>
                  {active ? reaction.activeLabel : reaction.label}
                  {count > 0 ? ` · ${count}` : ""}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-5 border-t border-line pt-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-base font-bold text-purple">
            同行留言（{post.replies.length}）
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              aria-expanded={replyOpen}
              onClick={() => {
                setReplyOpen((prev) => !prev);
                setReplyError("");
              }}
              className="inline-flex min-h-11 cursor-pointer items-center rounded-md border border-purple bg-cream px-3 py-1.5 text-sm font-bold text-purple hover:bg-chip"
            >
              {replyOpen ? "收起留言框" : "写一句鼓励"}
            </button>
            {post.isMine ? (
              <button
                type="button"
                onClick={() => deleteMyPost(post.id)}
                className="inline-flex min-h-11 cursor-pointer items-center rounded-md border border-line bg-cream px-3 py-1.5 text-sm font-bold text-ink hover:border-purple"
              >
                撤回这篇分享
              </button>
            ) : null}
          </div>
        </div>

        {post.replies.length > 0 ? (
          <ul className="mt-3 space-y-3 p-0 list-none">
            {post.replies.map((reply) => (
              <li
                key={reply.id}
                className="rounded-md border border-line bg-cream px-4 py-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-bold text-purple">
                    {reply.author}
                  </span>
                  <div className="flex items-center gap-3">
                    <span className="text-sm text-ink">{reply.timeLabel}</span>
                    {reply.isMine ? (
                      <button
                        type="button"
                        onClick={() => deleteMyReply(post.id, reply.id)}
                        className="inline-flex min-h-9 cursor-pointer items-center rounded px-2 text-sm font-bold text-purple underline"
                      >
                        删除
                      </button>
                    ) : null}
                  </div>
                </div>
                <p className="mt-1.5 break-words text-base leading-relaxed text-ink">
                  {reply.body}
                </p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-sm leading-relaxed text-ink">
            还没有留言。如果你想给分享者留一句不带评判的陪伴，可以随时写下。
          </p>
        )}

        {replyOpen ? (
          <div className="mt-4 rounded-md border border-line bg-cream p-4">
            <p className="text-sm font-bold leading-relaxed text-purple">
              留言提醒：请倾听与共情，不评价外貌，也不替医生推荐处方药或偏方。
            </p>
            <div className="mt-3">
              <p className="text-sm font-bold text-ink">
                快捷同行语（点击可填入）：
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {QUICK_REPLIES.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => {
                      setReplyBody(preset);
                      setReplyError("");
                    }}
                    className="inline-flex min-h-11 cursor-pointer items-center rounded-md border border-line bg-paper px-3 py-1.5 text-left text-sm font-bold leading-snug text-ink hover:border-purple"
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-3">
              <label
                htmlFor={replyNickId}
                className="block text-sm font-bold text-ink"
              >
                署名（选填，留空则显示「匿名同行者（我）」）
              </label>
              <input
                id={replyNickId}
                type="text"
                maxLength={20}
                value={replyAuthor}
                onChange={(event) => setReplyAuthor(event.target.value)}
                placeholder="匿名同行者（我）"
                className="mt-1 min-h-11 w-full rounded-md border border-line bg-paper px-3 py-2 text-base text-ink"
              />
            </div>

            <div className="mt-3">
              <label
                htmlFor={replyInputId}
                className="block text-sm font-bold text-ink"
              >
                温和回应内容
              </label>
              <textarea
                id={replyInputId}
                rows={3}
                maxLength={300}
                value={replyBody}
                onChange={(event) => {
                  setReplyBody(event.target.value);
                  if (replyError) setReplyError("");
                }}
                placeholder="写下一句理解、陪伴或你自己的真实体会……"
                className="mt-1 w-full rounded-md border border-line bg-paper px-3 py-2 text-base leading-relaxed text-ink"
              />
            </div>

            {replyError ? (
              <p role="alert" className="mt-2 text-sm font-bold text-purple">
                {replyError}
              </p>
            ) : null}

            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={submitReply}
                className={primaryButtonClass}
              >
                发出同行留言
              </button>
              <button
                type="button"
                onClick={() => {
                  setReplyOpen(false);
                  setReplyError("");
                }}
                className={quietLinkClass}
              >
                取消
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </article>
  );
}

export function CommunityBoard() {
  const {
    posts,
    topicFilter,
    comfortOnly,
    authorFilter,
    setTopicFilter,
    setComfortOnly,
    selectAuthorFilter,
  } = useCommunitySession();

  const [pactOpen, setPactOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerTab, setDrawerTab] = useState<CommunityDrawerTab>("compose");
  const [publishedNotice, setPublishedNotice] = useState<string | null>(null);
  const openPreview = useOpenPreview();

  const feedHeadingRef = useRef<HTMLHeadingElement>(null);

  const visiblePosts = useMemo(
    () => filterPosts(posts, topicFilter, comfortOnly, authorFilter),
    [posts, topicFilter, comfortOnly, authorFilter],
  );

  const activeTopicInfo =
    TOPIC_ITEMS.find((item) => item.id === topicFilter) ?? TOPIC_ITEMS[0];
  const activeAuthorProfile = findCommunityAuthor(authorFilter);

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
      <SiteHeader
        activeNav="community"
        cta={
          <OpenPreviewButton className="rounded-lg px-5 py-2.5 text-sm">
            {labels.start}
          </OpenPreviewButton>
        }
      />

      <main
        id="community-main"
        tabIndex={-1}
        className="mx-auto w-full max-w-6xl px-6 py-10 lg:px-12 lg:py-12"
      >
        <section aria-labelledby="community-heading">
          <p className="inline-flex items-center gap-2 rounded-full bg-mist px-3.5 py-1 text-xs font-medium text-primary">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-primary" />
            无焦虑互助社区 · 不设热榜 · 不做皮肤比较
          </p>
          <h1
            id="community-heading"
            className="mt-4 font-serif text-[clamp(1.85rem,4vw,2.75rem)] leading-tight font-bold text-ink"
          >
            在这里，真实比完美更有价值
          </h1>
          <p className="mt-3 max-w-3xl text-base leading-relaxed text-muted">
            我们不是竞争者，而是同行者。这里没有热门排行榜、没有容貌比较，也不要求你先「战痘成功」才能发言——无论是踩坑、停滞期，还是暂时没有改善的日子，都可以坦然写下。
          </p>

          <p className="mt-4 rounded-xl border border-line bg-mist/70 px-4 py-3 text-sm font-medium leading-relaxed text-ink">
            前端交互原型说明：下方预置故事仅用于呈现社区氛围；你在本页发布的分享、温和回应与留言只存在这次访问里，刷新或关闭页面后会消失，不会上传到服务器。
          </p>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <button
              type="button"
              aria-expanded={composerOpen}
              onClick={() => {
                setComposerOpen((prev) => !prev);
                setPublishedNotice(null);
              }}
              className={`${primaryButtonClass} rounded-lg px-5 py-2.5 text-sm shadow-soft`}
            >
              {composerOpen ? "收起分享面板" : "写下我的真实经历"}
            </button>
            <button
              type="button"
              aria-expanded={pactOpen}
              onClick={() => setPactOpen((prev) => !prev)}
              className={`${quietLinkClass} rounded-lg bg-surface text-sm`}
            >
              {pactOpen ? "收起社区温和公约" : "阅读社区温和公约"}
            </button>
            <OpenPreviewButton variant="quiet">
              查看隐私与档案向导
            </button>
          </div>
        </section>

        {pactOpen ? (
          <section
            aria-label="社区温和公约"
            className="mt-6 border-y border-r border-line border-l-4 border-l-purple bg-paper p-5 sm:p-7"
          >
            <h2 className="text-xl leading-snug">社区温和公约</h2>
            <p className="mt-2 text-base leading-relaxed text-ink">
              为了守护一个不制造容貌焦虑、不盲目跟风的空间，所有分享与回应遵循以下三条约定：
            </p>
            <ol className="mt-4 grid gap-4 p-0 list-none sm:grid-cols-3">
              {COMMUNITY_PACT.map((rule, index) => (
                <li
                  key={rule.title}
                  className="rounded-md border border-line bg-cream p-4"
                >
                  <span className="inline-grid size-8 place-items-center rounded-full bg-purple text-sm font-bold text-cream">
                    0{index + 1}
                  </span>
                  <p className="mt-2.5 text-base font-bold leading-snug text-purple">
                    {rule.title}
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink">
                    {rule.detail}
                  </p>
                </li>
              ))}
            </ol>
          </section>
        ) : null}

        {publishedNotice ? (
          <div
            role="status"
            className="mt-6 rounded-md border-l-4 border-l-purple bg-chip px-4 py-3 font-bold text-purple"
          >
            {publishedNotice}
          </div>
        ) : null}

        <section aria-labelledby="feed-heading" className="mt-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2
                id="feed-heading"
                ref={feedHeadingRef}
                tabIndex={-1}
                className="text-[clamp(1.5rem,2.6vw,2rem)] leading-snug outline-none"
              >
                同行者的真实记录
              </h2>
              <p className="mt-1 text-base leading-relaxed text-ink">
                {activeTopicInfo.description}
              </p>
            </div>

            <button
              type="button"
              aria-pressed={comfortOnly}
              onClick={() => setComfortOnly(!comfortOnly)}
              className={comfortOnly ? chipSelectedClass : chipClass}
            >
              {comfortOnly
                ? "已开启：只看温和陪伴（隐藏恢复进展）"
                : "心理舒适开关：隐藏恢复进展，减少对比压力"}
            </button>
          </div>

          <div
            role="group"
            aria-label="按阶段筛选经历"
            className="mt-5 flex flex-wrap gap-2"
          >
            {TOPIC_ITEMS.map((item) => {
              const selected = topicFilter === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setTopicFilter(item.id)}
                  className={selected ? chipSelectedClass : chipClass}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          {activeAuthorProfile ? (
            <div
              role="status"
              className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-md border border-purple bg-chip px-4 py-2.5 text-sm font-bold text-purple"
            >
              <span>当前仅看：{activeAuthorProfile.displayName} 的分享</span>
              <button
                type="button"
                onClick={() => selectAuthorFilter(null)}
                className="inline-flex min-h-9 cursor-pointer items-center rounded-md border border-purple bg-paper px-3 text-sm font-bold text-purple hover:bg-cream"
              >
                恢复全部
              </button>
            </div>
          ) : null}

          {comfortOnly ? (
            <p className="mt-4 rounded-md bg-chip px-4 py-2.5 text-sm font-bold leading-relaxed text-purple">
              一个人的进步不应该成为另一个人的压力——当前已为你暂时收起「慢节奏恢复」类内容，只展示停滞期、踩坑与日常接纳。
            </p>
          ) : null}

          <div className="mt-6 grid items-start gap-8 lg:grid-cols-12">
            <div className="grid gap-6 lg:col-span-8">
              {visiblePosts.length > 0 ? (
                visiblePosts.map((post) => (
                  <StoryCard key={post.id} post={post} />
                ))
              ) : (
                <div className="rounded-xl border border-line bg-surface p-7 text-center shadow-card">
                  <p className="text-lg font-bold text-primary">
                    当前筛选条件下还没有经历记录
                  </p>
                  <p className="mt-2 text-sm text-muted">
                    你可以切换回「全部经历」，或写下第一篇属于这个阶段的真实记录。
                  </p>
                </div>
              )}
            </div>

            <aside className="space-y-6 lg:sticky lg:top-28 lg:col-span-4">
              <div className="rounded-xl border border-line bg-surface p-6 shadow-card">
                <h2 className="font-serif text-lg font-bold text-ink">社区温和公约</h2>
                <ol className="mt-4 space-y-3 p-0 list-none text-xs leading-relaxed text-muted">
                  {COMMUNITY_PACT.map((rule, index) => (
                    <li key={rule.title} className="flex items-start gap-2.5">
                      <span className="font-serif font-bold text-primary">
                        0{index + 1}.
                      </span>
                      <span>
                        <strong className="text-ink">{rule.title}</strong>：{rule.detail}
                      </span>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="rounded-xl border border-line bg-surface p-6 shadow-card">
                <h2 className="font-serif text-lg font-bold text-ink">写下真实经历</h2>
                <p className="mt-2 text-xs leading-relaxed text-muted">
                  支持匿名同行者发布，或可选附带当日生活摘要；不需要文采，也不需要得出结论。
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setComposerOpen(true);
                    setPublishedNotice(null);
                  }}
                  className={`${quietLinkClass} mt-4 w-full rounded-lg bg-mist text-xs`}
                >
                  展开完整发帖面板
                </button>
              </div>
            </aside>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
