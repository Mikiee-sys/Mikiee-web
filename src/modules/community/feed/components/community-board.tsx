"use client";

import Link from "next/link";
import { useId, useMemo, useRef, useState } from "react";
import { BetaFeedbackButton } from "@/modules/feedback";
import { useOpenPreview } from "@/modules/skin";
import { PrivacyBoundaryButton } from "@/shared/components/privacy-boundary-button";
import { labels, primaryButtonClass, quietLinkClass } from "@/shared/content/ui";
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
  type CommunityPostMedia,
} from "../lib/community";

function StoryMediaGrid({ media }: { media: CommunityPostMedia[] }) {
  const [revealedIds, setRevealedIds] = useState<string[]>([]);
  const validMedia = media.filter((item) => Boolean(item.previewUrl));
  if (validMedia.length === 0) return null;

  const toggleReveal = (id: string) => {
    setRevealedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  return (
    <div className="mt-5 grid gap-3 sm:grid-cols-2">
      {validMedia.map((item) => {
        const blurred = item.blurredByDefault && !revealedIds.includes(item.id);
        return (
          <figure
            key={item.id}
            className="relative m-0 overflow-hidden rounded-xl border border-line bg-cream"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={item.previewUrl}
              alt={item.alt}
              className={`h-52 w-full object-cover transition-all duration-300 ${
                blurred ? "scale-105 blur-xl" : "scale-100 blur-0"
              }`}
            />
            {item.blurredByDefault ? (
              <button
                type="button"
                aria-pressed={!blurred}
                onClick={() => toggleReveal(item.id)}
                className={
                  blurred
                    ? "absolute inset-0 flex cursor-pointer items-center justify-center bg-ink/15 px-4 text-center text-sm font-semibold text-surface backdrop-blur-xs transition-colors hover:bg-ink/25"
                    : "absolute right-2.5 bottom-2.5 inline-flex min-h-8 cursor-pointer items-center rounded-full border border-line bg-surface/90 px-3 text-xs font-semibold text-ink shadow-soft hover:bg-surface"
                }
              >
                {blurred ? "默认毛玻璃保护 · 轻点查看" : "收起毛玻璃"}
              </button>
            ) : null}
          </figure>
        );
      })}
    </div>
  );
}

const chipClass =
  "inline-flex min-h-11 cursor-pointer items-center rounded-md border border-line bg-paper px-3 py-2 text-left text-base leading-snug text-ink hover:border-purple";
const chipSelectedClass =
  "inline-flex min-h-11 cursor-pointer items-center rounded-md border-2 border-purple bg-chip px-3 py-2 text-left text-base font-bold leading-snug text-purple";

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

      {post.media && post.media.length > 0 ? (
        <StoryMediaGrid media={post.media} />
      ) : null}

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
    cloudConfigured,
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
      <header className="sticky top-0 z-30 border-b border-line bg-cream">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-4 gap-y-1 px-5 py-3 sm:px-8">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center gap-2 font-bold text-purple"
          >
            <span aria-hidden="true" className="size-2.5 bg-yellow" />
            <span>返回首页</span>
          </Link>
          <nav
            aria-label="站内页面导航"
            className="flex flex-wrap items-center gap-1 sm:gap-2"
          >
            <Link
              href="/skin"
              className="inline-flex min-h-11 items-center rounded-full px-3 font-bold text-ink hover:bg-chip"
            >
              皮肤管理
            </Link>
            <Link
              href="/checkin"
              className="inline-flex min-h-11 items-center rounded-full px-3 font-bold text-ink hover:bg-chip"
            >
              日常生活
            </Link>
            <span
              aria-current="page"
              className="inline-flex min-h-11 items-center rounded-full bg-chip px-3 font-bold text-purple"
            >
              社区分享
            </span>
            <BetaFeedbackButton />
          </nav>
        </div>
      </header>

      <main
        id="community-main"
        tabIndex={-1}
        className="mx-auto w-full max-w-4xl px-5 pt-10 pb-28 sm:px-8 md:py-14"
      >
        <section aria-labelledby="community-heading">
          <p className="text-base font-bold text-purple">无焦虑互助社区 · 同行空间</p>
          <h1
            id="community-heading"
            className="mt-2 text-[clamp(1.85rem,4vw,2.85rem)] leading-snug"
          >
            在这里，真实比完美更有价值
          </h1>
          <p className="mt-4 max-w-3xl text-lg leading-9 text-ink">
            我们不是竞争者，而是同行者。这里没有热门排行榜、没有容貌比较，也不要求你先「战痘成功」才能发言——无论是踩坑、停滞期，还是暂时没有改善的日子，都可以坦然写下。
          </p>

          <p className="mt-4 rounded-md bg-chip px-4 py-3 text-base font-bold leading-relaxed text-ink">
            {cloudConfigured
              ? "内测说明：当前已接入云端互助社区，使用内测邀请码提交的分享经温和审核后公开展示；如暂无已审新帖，下方将先以预置故事呈现社区氛围。"
              : "前端交互原型说明：下方预置故事仅用于呈现社区氛围；你在本页发布的分享、温和回应与留言只存在这次访问里，刷新或关闭页面后会消失，不会上传到服务器。"}
          </p>

          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              aria-expanded={pactOpen}
              onClick={() => setPactOpen((prev) => !prev)}
              className={quietLinkClass}
            >
              {pactOpen ? "收起社区温和公约" : "阅读社区温和公约"}
            </button>
            <button
              type="button"
              onClick={openPreview}
              className={quietLinkClass}
            >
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
                  <span className="inline-grid size-8 place-items-center rounded-full bg-yellow text-sm font-bold text-purple">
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

          <div className="mt-6 grid gap-6">
            {visiblePosts.length > 0 ? (
              visiblePosts.map((post) => (
                <StoryCard key={post.id} post={post} />
              ))
            ) : (
              <div className="rounded-lg border border-line bg-paper p-7 text-center">
                <p className="text-lg font-bold text-purple">
                  当前筛选条件下还没有经历记录
                </p>
                <p className="mt-2 text-base text-ink">
                  你可以切换回「全部经历」，或点击右侧「+ 写经历」写下第一篇属于这个阶段的真实记录。
                </p>
              </div>
            )}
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

      <footer className="mt-10 border-t border-line px-5 py-8 pb-[max(2rem,env(safe-area-inset-bottom))] sm:px-8">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-5">
            <Link
              href="/"
              className="inline-flex min-h-11 items-center font-bold text-purple"
            >
              返回首页
            </Link>
            <PrivacyBoundaryButton />
          </div>
          <p className="text-sm font-bold text-ink">
            真正的改变始于理解，而不是焦虑。
          </p>
        </div>
      </footer>
    </>
  );
}
