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
  COMMUNITY_PACT,
  CONTEXT_TAG_OPTIONS,
  NATURE_META,
  QUICK_REPLIES,
  REACTION_META,
  TOPIC_ITEMS,
  WRITING_PROMPTS,
  filterPosts,
  type CommunityPost,
  type CommunityTopic,
  type IdentityMode,
  type PostNature,
  type SkinContextTag,
} from "../lib/community";
import { labels, primaryButtonClass, quietLinkClass } from "@/shared/content/ui";

const chipClass =
  "inline-flex min-h-11 cursor-pointer items-center rounded-full border border-line bg-surface px-4 py-2 text-left text-sm leading-snug text-ink shadow-soft transition-colors hover:border-primary/50";
const chipSelectedClass =
  "inline-flex min-h-11 cursor-pointer items-center rounded-full border border-primary bg-mist px-4 py-2 text-left text-sm font-bold leading-snug text-primary shadow-soft";

const COMPOSE_TOPICS = TOPIC_ITEMS.filter(
  (item): item is { id: CommunityTopic; label: string; description: string } =>
    item.id !== "all",
);

const NATURE_OPTIONS: { id: PostNature; label: string }[] = [
  { id: "life_note", label: "个人生活记录" },
  { id: "skincare_feel", label: "护肤使用感受（非推荐）" },
  { id: "medical_visit", label: "就医过程记录（非处方建议）" },
];

function summarizeLatestCheckin(records: CheckinRecord[]): string | null {
  const latest = records[records.length - 1];
  if (!latest) return null;
  const [, month, day] = latest.localDate.split("-");
  const parts: string[] = [`${Number(month)} 月 ${Number(day)} 日`];
  if (latest.sleep) {
    const mins =
      latest.sleep.minutes > 0 ? ` ${latest.sleep.minutes} 分` : "";
    parts.push(`睡眠 ${latest.sleep.hours} 小时${mins}`);
  }
  if (latest.exercise) {
    if (latest.exercise.status === "yes") {
      const total = latest.exercise.items.reduce(
        (sum, item) => sum + item.minutes,
        0,
      );
      parts.push(`有运动（${total} 分钟）`);
    } else if (latest.exercise.status === "no") {
      parts.push("当天未运动");
    }
  }
  if (latest.mood) {
    if (latest.mood.tags.length > 0) {
      parts.push(
        `心情：${latest.mood.tags.map((tag) => MOOD_LABEL[tag]).join("、")}`,
      );
    } else if (latest.mood.unclear) {
      parts.push("心情：暂时说不清");
    }
  }
  return `来自本次访问自选打卡：${parts.join(" · ")}`;
}

function StoryCard({ post }: { post: CommunityPost }) {
  const { toggleReaction, deleteMyPost, addReply, deleteMyReply } =
    useCommunitySession();
  const [replyOpen, setReplyOpen] = useState(false);
  const [replyAuthor, setReplyAuthor] = useState("");
  const [replyBody, setReplyBody] = useState("");
  const [replyError, setReplyError] = useState("");
  const replyInputId = useId();
  const replyNickId = useId();

  const topicLabel =
    TOPIC_ITEMS.find((item) => item.id === post.topic)?.label ?? "真实经历";
  const natureInfo = NATURE_META[post.nature];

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

      <h3 className="mt-4 break-words text-[clamp(1.25rem,2.4vw,1.55rem)] leading-snug">
        {post.title}
      </h3>

      <p className="mt-2 text-sm font-bold text-purple">分享者：{post.author}</p>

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
    setTopicFilter,
    setComfortOnly,
    addPost,
  } = useCommunitySession();
  const { records } = useCheckinSession();

  const [pactOpen, setPactOpen] = useState(false);
  const [composerOpen, setComposerOpen] = useState(false);
  const [identityMode, setIdentityMode] = useState<IdentityMode>("anonymous");
  const [nickname, setNickname] = useState("");
  const [topic, setTopic] = useState<CommunityTopic>("plateau");
  const [nature, setNature] = useState<PostNature>("life_note");
  const [title, setTitle] = useState("");
  const [bodyText, setBodyText] = useState("");
  const [selectedTags, setSelectedTags] = useState<SkinContextTag[]>([]);
  const [attachCheckin, setAttachCheckin] = useState(false);
  const [formErrors, setFormErrors] = useState<string[]>([]);
  const [publishedNotice, setPublishedNotice] = useState<string | null>(null);

  const feedHeadingRef = useRef<HTMLHeadingElement>(null);
  const nickInputId = useId();
  const titleInputId = useId();
  const bodyInputId = useId();

  const latestCheckinSummary = useMemo(
    () => summarizeLatestCheckin(records),
    [records],
  );

  const visiblePosts = useMemo(
    () => filterPosts(posts, topicFilter, comfortOnly),
    [posts, topicFilter, comfortOnly],
  );

  const activeTopicInfo =
    TOPIC_ITEMS.find((item) => item.id === topicFilter) ?? TOPIC_ITEMS[0];

  function toggleTag(tag: SkinContextTag) {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((item) => item !== tag) : [...prev, tag],
    );
  }

  function applyPrompt(index: number) {
    const prompt = WRITING_PROMPTS[index];
    if (!prompt) return;
    setTopic(prompt.topic);
    setNature(prompt.nature);
    if (!title.trim()) {
      setTitle(prompt.titlePlaceholder.replace(/^例如：/, ""));
    }
    if (!bodyText.trim()) {
      setBodyText(prompt.starter);
    }
    setFormErrors([]);
  }

  function handlePublish() {
    const nextErrors: string[] = [];
    if (!title.trim()) {
      nextErrors.push("请填写一个简短的标题，方便同路人了解你的阶段。");
    }
    if (!bodyText.trim()) {
      nextErrors.push("请写下你想分享的真实经历或此刻的感受。");
    }
    if (identityMode === "nickname" && !nickname.trim()) {
      nextErrors.push("选择了使用社区昵称时，请填写一个临时昵称，或改选匿名参与。");
    }
    if (nextErrors.length > 0) {
      setFormErrors(nextErrors);
      return;
    }

    addPost({
      identityMode,
      nickname,
      topic,
      nature,
      title,
      bodyText,
      contextTags: selectedTags,
      checkinSummary:
        attachCheckin && latestCheckinSummary
          ? latestCheckinSummary
          : undefined,
    });

    if (topicFilter !== "all" && topicFilter !== topic) {
      setTopicFilter("all");
    }
    if (comfortOnly && topic === "gentle_progress") {
      setComfortOnly(false);
    }

    setTitle("");
    setBodyText("");
    setSelectedTags([]);
    setAttachCheckin(false);
    setFormErrors([]);
    setComposerOpen(false);
    setPublishedNotice(
      "你的经历已出现在下方列表中（仅保存在本次访问内存里，刷新或关闭页面即消失）。",
    );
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
            </OpenPreviewButton>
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

        {composerOpen ? (
          <section
            aria-labelledby="composer-heading"
            className="mt-8 rounded-lg border-2 border-purple bg-paper p-5 sm:p-7"
          >
            <div aria-hidden="true" className="mb-4 h-1 w-12 bg-yellow" />
            <h2 id="composer-heading" className="text-2xl leading-snug">
              分享一段真实经历
            </h2>
            <p className="mt-2 text-base leading-relaxed text-ink">
              不需要文采，也不需要得出结论。回答只留在这次访问里，随时可以撤回。
            </p>

            <div className="mt-5 rounded-md bg-cream p-4">
              <p className="text-sm font-bold text-purple">
                不知道从哪写起？可以点选一个温和切入点：
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {WRITING_PROMPTS.map((prompt, index) => (
                  <button
                    key={prompt.label}
                    type="button"
                    onClick={() => applyPrompt(index)}
                    className={chipClass}
                  >
                    {prompt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-6 grid gap-6">
              <fieldset className="min-w-0 border-0 p-0">
                <legend className="text-base font-bold text-purple">
                  1. 你希望怎样展示署名？
                </legend>
                <p className="mt-1 text-sm leading-relaxed text-ink">
                  呼应隐私边界设定：你可以用匿名同行者身份，也可以起一个本次访问的临时昵称。
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  <button
                    type="button"
                    aria-pressed={identityMode === "anonymous"}
                    onClick={() => setIdentityMode("anonymous")}
                    className={
                      identityMode === "anonymous"
                        ? chipSelectedClass
                        : chipClass
                    }
                  >
                    用匿名方式参与
                  </button>
                  <button
                    type="button"
                    aria-pressed={identityMode === "nickname"}
                    onClick={() => setIdentityMode("nickname")}
                    className={
                      identityMode === "nickname"
                        ? chipSelectedClass
                        : chipClass
                    }
                  >
                    使用临时社区昵称
                  </button>
                </div>
                {identityMode === "nickname" ? (
                  <div className="mt-3">
                    <label
                      htmlFor={nickInputId}
                      className="block text-sm font-bold text-ink"
                    >
                      本次访问昵称
                    </label>
                    <input
                      id={nickInputId}
                      type="text"
                      maxLength={20}
                      value={nickname}
                      onChange={(event) => setNickname(event.target.value)}
                      placeholder="例如：慢一点的阿柑"
                      className="mt-1 min-h-11 w-full max-w-sm rounded-md border border-line bg-cream px-3 py-2 text-base text-ink"
                    />
                  </div>
                ) : null}
              </fieldset>

              <fieldset className="min-w-0 border-0 p-0">
                <legend className="text-base font-bold text-purple">
                  2. 这段经历更接近哪个阶段？
                </legend>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {COMPOSE_TOPICS.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      aria-pressed={topic === item.id}
                      onClick={() => setTopic(item.id)}
                      className={
                        topic === item.id ? chipSelectedClass : chipClass
                      }
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </fieldset>

              <fieldset className="min-w-0 border-0 p-0">
                <legend className="text-base font-bold text-purple">
                  3. 内容性质标注（区分个人体验与医疗建议）
                </legend>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {NATURE_OPTIONS.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      aria-pressed={nature === item.id}
                      onClick={() => setNature(item.id)}
                      className={
                        nature === item.id ? chipSelectedClass : chipClass
                      }
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </fieldset>

              <div>
                <label
                  htmlFor={titleInputId}
                  className="block text-base font-bold text-purple"
                >
                  4. 一句话标题
                </label>
                <input
                  id={titleInputId}
                  type="text"
                  maxLength={60}
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  placeholder="例如：今天虽然还在爆痘，但没有再对着镜子数个数了"
                  className="mt-2 min-h-11 w-full rounded-md border border-line bg-cream px-3 py-2 text-base text-ink"
                />
              </div>

              <div>
                <label
                  htmlFor={bodyInputId}
                  className="block text-base font-bold text-purple"
                >
                  5. 你的真实经历或感受
                </label>
                <textarea
                  id={bodyInputId}
                  rows={5}
                  maxLength={1200}
                  value={bodyText}
                  onChange={(event) => setBodyText(event.target.value)}
                  placeholder="可以写皮肤状态、试错教训、看医生的收获，或者只是今天和焦虑共处的一件小事……"
                  className="mt-2 w-full rounded-md border border-line bg-cream px-3 py-2.5 text-base leading-relaxed text-ink"
                />
              </div>

              <fieldset className="min-w-0 border-0 p-0">
                <legend className="text-base font-bold text-purple">
                  6. 附带阶段标签（选填，可多选）
                </legend>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {CONTEXT_TAG_OPTIONS.map((tag) => {
                    const active = selectedTags.includes(tag);
                    return (
                      <button
                        key={tag}
                        type="button"
                        aria-pressed={active}
                        onClick={() => toggleTag(tag)}
                        className={active ? chipSelectedClass : chipClass}
                      >
                        # {tag}
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              <div className="rounded-md border border-line bg-cream p-4">
                <p className="text-base font-bold text-purple">
                  7. 自选附加生活观察摘要（默认不附带）
                </p>
                {latestCheckinSummary ? (
                  <div className="mt-2">
                    <p className="text-sm leading-relaxed text-ink">
                      检测到你在本次访问中记录了生活打卡，你可以自由选择是否附带摘要：
                    </p>
                    <p className="mt-2 rounded bg-paper px-3 py-2 text-sm font-bold text-ink">
                      {latestCheckinSummary}
                    </p>
                    <button
                      type="button"
                      aria-pressed={attachCheckin}
                      onClick={() => setAttachCheckin((prev) => !prev)}
                      className={`mt-3 ${attachCheckin ? chipSelectedClass : chipClass}`}
                    >
                      {attachCheckin
                        ? "已选择附带这条打卡摘要"
                        : "附带这条自选打卡摘要"}
                    </button>
                  </div>
                ) : (
                  <p className="mt-1.5 text-sm leading-relaxed text-ink">
                    本次访问暂未填写日常生活打卡。如果你想结合睡眠、运动与心情观察，可先前往{" "}
                    <Link
                      href="/checkin"
                      className="font-bold text-purple underline"
                    >
                      日常生活打卡
                    </Link>
                    ，也可以直接发布纯文字经历。
                  </p>
                )}
              </div>

              {formErrors.length > 0 ? (
                <div
                  role="alert"
                  className="rounded-md border-2 border-purple bg-chip p-4"
                >
                  <p className="font-bold text-purple">发布前请补充以下内容：</p>
                  <ul className="mt-2 list-disc pl-5 text-sm font-bold text-ink">
                    {formErrors.map((err) => (
                      <li key={err}>{err}</li>
                    ))}
                  </ul>
                </div>
              ) : null}

              <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <button
                  type="button"
                  onClick={handlePublish}
                  className={primaryButtonClass}
                >
                  发布到本次访问社区
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setComposerOpen(false);
                    setFormErrors([]);
                  }}
                  className={quietLinkClass}
                >
                  暂不发布
                </button>
              </div>
            </div>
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
