"use client";

import Link from "next/link";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { useCheckinSession } from "@/modules/daily";
import { primaryButtonClass, quietLinkClass } from "@/shared/content/ui";
import { compressAndStripPhoto } from "@/shared/lib/local-photo";
import { useCommunitySession } from "./community-session";
import type { CommunityDrawerTab } from "./community-floating-dock";
import {
  COMMUNITY_AUTHORS,
  CONTEXT_TAG_OPTIONS,
  TOPIC_ITEMS,
  WRITING_PROMPTS,
  buildLatestCheckinSnapshot,
  formatCheckinInlineSummary,
  type CommunityPostMedia,
  type CommunityTopic,
  type IdentityMode,
  type PostNature,
  type SkinContextTag,
} from "../lib/community";

const MAX_POST_PHOTOS = 4;

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ""));
    reader.onerror = () => reject(new Error("read_failed"));
    reader.readAsDataURL(blob);
  });
}

const chipClass =
  "inline-flex min-h-10 cursor-pointer items-center rounded-md border border-line bg-paper px-3 py-1.5 text-left text-sm leading-snug text-ink hover:border-purple";
const chipSelectedClass =
  "inline-flex min-h-10 cursor-pointer items-center rounded-md border-2 border-purple bg-chip px-3 py-1.5 text-left text-sm font-bold leading-snug text-purple";

const COMPOSE_TOPICS = TOPIC_ITEMS.filter(
  (item): item is { id: CommunityTopic; label: string; description: string } =>
    item.id !== "all",
);

const NATURE_OPTIONS: { id: PostNature; label: string }[] = [
  { id: "life_note", label: "个人生活记录" },
  { id: "skincare_feel", label: "护肤使用感受（非推荐）" },
  { id: "medical_visit", label: "就医过程记录（非处方建议）" },
];

const DRAWER_TABS: { id: CommunityDrawerTab; label: string }[] = [
  { id: "compose", label: "+ 写经历" },
  { id: "checkin", label: "我的打卡" },
  { id: "following", label: "我的关注" },
];

interface CommunityDrawerProps {
  open: boolean;
  activeTab: CommunityDrawerTab;
  onTabChange: (tab: CommunityDrawerTab) => void;
  onClose: () => void;
  onPublished: (notice: string) => void;
}

export function CommunityDrawer({
  open,
  activeTab,
  onTabChange,
  onClose,
  onPublished,
}: CommunityDrawerProps) {
  const {
    cloudConfigured,
    topicFilter,
    comfortOnly,
    followedAuthorIds,
    followerCounts,
    authorFilter,
    setTopicFilter,
    setComfortOnly,
    toggleFollow,
    selectAuthorFilter,
    addPost,
  } = useCommunitySession();
  const { records } = useCheckinSession();

  const [identityMode, setIdentityMode] = useState<IdentityMode>("anonymous");
  const [nickname, setNickname] = useState("");
  const [topic, setTopic] = useState<CommunityTopic>("plateau");
  const [nature, setNature] = useState<PostNature>("life_note");
  const [title, setTitle] = useState("");
  const [bodyText, setBodyText] = useState("");
  const [selectedTags, setSelectedTags] = useState<SkinContextTag[]>([]);
  const [attachCheckin, setAttachCheckin] = useState(false);
  const [inviteCode, setInviteCode] = useState("");
  const [draftMedia, setDraftMedia] = useState<CommunityPostMedia[]>([]);
  const [uploadingPhotos, setUploadingPhotos] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [formErrors, setFormErrors] = useState<string[]>([]);

  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const nickInputId = useId();
  const titleInputId = useId();
  const bodyInputId = useId();
  const inviteInputId = useId();

  const checkinSnapshot = useMemo(
    () => buildLatestCheckinSnapshot(records),
    [records],
  );
  const latestCheckinSummary = useMemo(
    () => formatCheckinInlineSummary(records),
    [records],
  );

  const followedAuthors = useMemo(
    () =>
      COMMUNITY_AUTHORS.filter((author) =>
        followedAuthorIds.includes(author.id),
      ),
    [followedAuthorIds],
  );

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    const frame = requestAnimationFrame(() => {
      closeBtnRef.current?.focus();
    });
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      cancelAnimationFrame(frame);
    };
  }, [open, onClose]);

  if (!open) return null;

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

  async function handleSelectPhotos(files: FileList | null) {
    if (!files || files.length === 0) return;
    const remaining = MAX_POST_PHOTOS - draftMedia.length;
    if (remaining <= 0) {
      setFormErrors([`每篇分享最多上传 ${MAX_POST_PHOTOS} 张照片。`]);
      return;
    }
    setUploadingPhotos(true);
    setFormErrors([]);
    try {
      const picks = [...files].slice(0, remaining);
      const nextItems: CommunityPostMedia[] = [];
      for (let i = 0; i < picks.length; i += 1) {
        const processed = await compressAndStripPhoto(picks[i], {
          maxDimension: 1280,
          quality: 0.78,
        });
        const dataUrl = await blobToDataUrl(processed.blob);
        nextItems.push({
          id: `media-${Date.now()}-${i}`,
          alt: `分享附图 ${draftMedia.length + i + 1}`,
          previewUrl: dataUrl,
          blurredByDefault: true,
        });
      }
      setDraftMedia((prev) => [...prev, ...nextItems].slice(0, MAX_POST_PHOTOS));
    } catch {
      setFormErrors(["照片处理失败，请换一张图片重试。"]);
    } finally {
      setUploadingPhotos(false);
    }
  }

  async function handlePublish() {
    const nextErrors: string[] = [];
    if (!title.trim()) {
      nextErrors.push("请填写一个简短的标题，方便同路人了解你的阶段。");
    }
    if (!bodyText.trim()) {
      nextErrors.push("请写下你想分享的真实经历或此刻的感受。");
    }
    if (identityMode === "nickname" && !nickname.trim()) {
      nextErrors.push(
        "选择了使用社区昵称时，请填写一个临时昵称，或改选匿名参与。",
      );
    }
    if (cloudConfigured && !inviteCode.trim()) {
      nextErrors.push("当前为内测云端社区，请填写内测邀请码后再提交审核。");
    }
    if (nextErrors.length > 0) {
      setFormErrors(nextErrors);
      return;
    }

    const bodyParagraphs = bodyText
      .split(/\n{2,}|\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);
    const checkinSummary =
      attachCheckin && latestCheckinSummary ? latestCheckinSummary : undefined;

    setPublishing(true);
    try {
      const response = await fetch("/api/community/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          identityMode,
          nickname,
          topic,
          nature,
          title: title.trim(),
          bodyParagraphs: bodyParagraphs.length > 0 ? bodyParagraphs : [bodyText.trim()],
          contextTags: selectedTags,
          checkinSummary,
          media: draftMedia,
          inviteCode: inviteCode.trim(),
        }),
      });
      const result = (await response.json().catch(() => null)) as {
        ok?: boolean;
        mode?: "cloudbase" | "local";
        status?: "pending" | "session";
        error?: string;
      } | null;

      if (!response.ok || !result?.ok) {
        setFormErrors([result?.error ?? "提交暂时未成功，请稍后再试。"]);
        return;
      }

      if (result.mode === "cloudbase") {
        setTitle("");
        setBodyText("");
        setSelectedTags([]);
        setAttachCheckin(false);
        setDraftMedia([]);
        setInviteCode("");
        setFormErrors([]);
        onClose();
        onPublished(
          "已提交内测审核，审核通过后会出现在社区公开列表中。",
        );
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
        checkinSummary,
        media: draftMedia,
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
      setDraftMedia([]);
      setFormErrors([]);
      onClose();
      onPublished(
        "你的经历已出现在下方列表中（仅保存在本次访问内存里，刷新或关闭页面即消失）。",
      );
    } catch {
      setFormErrors(["网络暂时不太稳定，请稍后再试。"]);
    } finally {
      setPublishing(false);
    }
  }

  function handleSelectAuthor(authorId: string) {
    selectAuthorFilter(authorId);
    onClose();
  }

  return (
    <div className="fixed inset-0 z-40">
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 bg-purple-deep/25 backdrop-blur-[2px]"
      />
      <section
        id="community-tools-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="community-drawer-title"
        className="fixed top-0 right-0 z-50 flex h-full w-full max-w-[440px] flex-col border-l border-line bg-paper shadow-2xl"
      >
        <div className="border-b border-line px-5 pt-5 pb-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2
                id="community-drawer-title"
                className="text-xl leading-snug text-purple"
              >
                社区同行工具
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-ink">
                随时收起，不打断你的阅读节奏
              </p>
            </div>
            <button
              ref={closeBtnRef}
              type="button"
              aria-label="关闭社区同行工具侧边栏"
              onClick={onClose}
              className="inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-md border border-line bg-cream text-lg font-bold text-purple hover:border-purple"
            >
              ×
            </button>
          </div>

          <div
            role="tablist"
            aria-label="侧边栏功能切换"
            className="mt-4 grid grid-cols-3 gap-1.5 rounded-lg bg-cream p-1"
          >
            {DRAWER_TABS.map((tab) => {
              const selected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => onTabChange(tab.id)}
                  className={`min-h-10 cursor-pointer rounded-md px-2 py-1.5 text-sm font-bold transition-colors ${
                    selected
                      ? "bg-purple text-cream"
                      : "text-ink hover:bg-chip hover:text-purple"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-5">
          {activeTab === "compose" ? (
            <div aria-labelledby="composer-heading">
              <div aria-hidden="true" className="mb-3 h-1 w-10 bg-yellow" />
              <h3 id="composer-heading" className="text-xl leading-snug">
                分享一段真实经历
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-ink">
                不需要文采，也不需要得出结论。回答只留在这次访问里，随时可以撤回。
              </p>

              <div className="mt-4 rounded-md bg-cream p-3.5">
                <p className="text-sm font-bold text-purple">
                  不知道从哪写起？可以点选一个温和切入点：
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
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

              <div className="mt-5 grid gap-5">
                <fieldset className="min-w-0 border-0 p-0">
                  <legend className="text-sm font-bold text-purple">
                    1. 你希望怎样展示署名？
                  </legend>
                  <p className="mt-1 text-xs leading-relaxed text-ink">
                    呼应隐私边界设定：你可以用匿名同行者身份，也可以起一个本次访问的临时昵称。
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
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
                    <div className="mt-2.5">
                      <label
                        htmlFor={nickInputId}
                        className="block text-xs font-bold text-ink"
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
                        className="mt-1 min-h-10 w-full rounded-md border border-line bg-cream px-3 py-1.5 text-sm text-ink"
                      />
                    </div>
                  ) : null}
                </fieldset>

                <fieldset className="min-w-0 border-0 p-0">
                  <legend className="text-sm font-bold text-purple">
                    2. 这段经历更接近哪个阶段？
                  </legend>
                  <div className="mt-2 flex flex-wrap gap-2">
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
                  <legend className="text-sm font-bold text-purple">
                    3. 内容性质标注（区分个人体验与医疗建议）
                  </legend>
                  <div className="mt-2 flex flex-wrap gap-2">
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
                    className="block text-sm font-bold text-purple"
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
                    className="mt-1.5 min-h-10 w-full rounded-md border border-line bg-cream px-3 py-2 text-sm text-ink"
                  />
                </div>

                <div>
                  <label
                    htmlFor={bodyInputId}
                    className="block text-sm font-bold text-purple"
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
                    className="mt-1.5 w-full rounded-md border border-line bg-cream px-3 py-2 text-sm leading-relaxed text-ink"
                  />
                </div>

                <fieldset className="min-w-0 border-0 p-0">
                  <legend className="text-sm font-bold text-purple">
                    6. 附带阶段标签（选填，可多选）
                  </legend>
                  <div className="mt-2 flex flex-wrap gap-2">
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

                <div className="rounded-md border border-line bg-cream p-3.5">
                  <p className="text-sm font-bold text-purple">
                    7. 自选附加生活观察摘要（默认不附带）
                  </p>
                  {latestCheckinSummary ? (
                    <div className="mt-2">
                      <p className="text-xs leading-relaxed text-ink">
                        检测到你在本次访问中记录了生活打卡，你可以自由选择是否附带摘要：
                      </p>
                      <p className="mt-2 rounded bg-paper px-3 py-2 text-xs font-bold text-ink">
                        {latestCheckinSummary}
                      </p>
                      <button
                        type="button"
                        aria-pressed={attachCheckin}
                        onClick={() => setAttachCheckin((prev) => !prev)}
                        className={`mt-2.5 ${attachCheckin ? chipSelectedClass : chipClass}`}
                      >
                        {attachCheckin
                          ? "已选择附带这条打卡摘要"
                          : "附带这条自选打卡摘要"}
                      </button>
                    </div>
                  ) : (
                    <p className="mt-1.5 text-xs leading-relaxed text-ink">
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

                <div className="rounded-md border border-line bg-cream p-3.5">
                  <p className="text-sm font-bold text-purple">
                    附图（可选，最多 {MAX_POST_PHOTOS} 张，自动压缩并剥离 EXIF）
                  </p>
                  <label className="mt-2 inline-flex min-h-10 cursor-pointer items-center rounded-md border border-line bg-paper px-3 text-sm font-semibold text-ink hover:border-purple">
                    {uploadingPhotos ? "正在压缩处理…" : "选择图片（默认毛玻璃保护）"}
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      disabled={uploadingPhotos || draftMedia.length >= MAX_POST_PHOTOS}
                      className="sr-only"
                      onChange={(event) => {
                        void handleSelectPhotos(event.target.files);
                        event.target.value = "";
                      }}
                    />
                  </label>
                  {draftMedia.length > 0 ? (
                    <ul className="mt-3 grid grid-cols-2 gap-2.5 p-0 list-none">
                      {draftMedia.map((item) => (
                        <li
                          key={item.id}
                          className="overflow-hidden rounded-lg border border-line bg-paper p-1.5"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={item.previewUrl}
                            alt={item.alt}
                            className={`h-24 w-full rounded object-cover ${
                              item.blurredByDefault ? "blur-sm" : ""
                            }`}
                          />
                          <div className="mt-1.5 flex items-center justify-between gap-1 text-xs">
                            <label className="inline-flex cursor-pointer items-center gap-1 text-ink">
                              <input
                                type="checkbox"
                                checked={item.blurredByDefault}
                                onChange={(e) => {
                                  const checked = e.target.checked;
                                  setDraftMedia((prev) =>
                                    prev.map((m) =>
                                      m.id === item.id
                                        ? { ...m, blurredByDefault: checked }
                                        : m,
                                    ),
                                  );
                                }}
                              />
                              毛玻璃
                            </label>
                            <button
                              type="button"
                              onClick={() =>
                                setDraftMedia((prev) =>
                                  prev.filter((m) => m.id !== item.id),
                                )
                              }
                              className="cursor-pointer font-semibold text-purple underline"
                            >
                              移除
                            </button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </div>

                <div className="rounded-md border border-line bg-cream p-3.5">
                  <label
                    htmlFor={inviteInputId}
                    className="block text-sm font-bold text-purple"
                  >
                    内测邀请码{cloudConfigured ? "（必填）" : "（接入云端后启用）"}
                  </label>
                  <input
                    id={inviteInputId}
                    type="text"
                    value={inviteCode}
                    onChange={(event) => setInviteCode(event.target.value)}
                    placeholder="填写内测邀请码以提交云端审核"
                    className="mt-2 min-h-10 w-full rounded-md border border-line bg-paper px-3 text-sm text-ink"
                  />
                </div>

                {formErrors.length > 0 ? (
                  <div
                    role="alert"
                    className="rounded-md border-2 border-purple bg-chip p-3.5"
                  >
                    <p className="text-sm font-bold text-purple">
                      发布前请补充以下内容：
                    </p>
                    <ul className="mt-1.5 list-disc pl-5 text-xs font-bold text-ink">
                      {formErrors.map((err) => (
                        <li key={err}>{err}</li>
                      ))}
                    </ul>
                  </div>
                ) : null}

                <div className="flex flex-col gap-2.5 pt-1">
                  <button
                    type="button"
                    disabled={publishing || uploadingPhotos}
                    onClick={() => void handlePublish()}
                    className={`${primaryButtonClass} w-full disabled:opacity-60`}
                  >
                    {publishing
                      ? "提交中…"
                      : cloudConfigured
                        ? "提交内测审核"
                        : "发布到本次访问社区"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setFormErrors([]);
                      onClose();
                    }}
                    className={`${quietLinkClass} w-full`}
                  >
                    暂不发布
                  </button>
                </div>
              </div>
            </div>
          ) : null}

          {activeTab === "checkin" ? (
            <div>
              <div className="rounded-lg border border-line bg-cream p-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-lg leading-snug text-purple">
                    我的打卡情况
                  </h3>
                  {checkinSnapshot ? (
                    <span className="text-xs font-bold text-ink">
                      最近记录 · {checkinSnapshot.dateLabel}
                    </span>
                  ) : null}
                </div>

                {checkinSnapshot ? (
                  <>
                    <dl className="mt-4 divide-y divide-line border-y border-line">
                      <div className="flex items-center justify-between gap-3 py-2.5 text-sm">
                        <dt className="font-bold text-ink">睡眠</dt>
                        <dd className="m-0 font-bold text-purple">
                          {checkinSnapshot.sleepText}
                        </dd>
                      </div>
                      <div className="flex items-center justify-between gap-3 py-2.5 text-sm">
                        <dt className="font-bold text-ink">运动</dt>
                        <dd className="m-0 font-bold text-purple">
                          {checkinSnapshot.exerciseText}
                        </dd>
                      </div>
                      <div className="flex items-center justify-between gap-3 py-2.5 text-sm">
                        <dt className="font-bold text-ink">心情</dt>
                        <dd className="m-0 font-bold text-purple">
                          {checkinSnapshot.moodText}
                        </dd>
                      </div>
                    </dl>
                    <p className="mt-3 text-xs leading-relaxed text-ink">
                      缺失不等于 0，仅展示本次访问自选记录。
                      {checkinSnapshot.totalDays > 1
                        ? ` 本次访问共记下 ${checkinSnapshot.totalDays} 天观察（不计连续天数）。`
                        : ""}
                    </p>
                    <div className="mt-4 grid grid-cols-2 gap-2.5">
                      <Link
                        href="/checkin"
                        className="inline-flex min-h-11 items-center justify-center rounded-md bg-purple px-3 text-sm font-bold text-cream hover:bg-purple-deep"
                      >
                        继续记录
                      </Link>
                      <Link
                        href="/trends"
                        className="inline-flex min-h-11 items-center justify-center rounded-md border border-purple bg-paper px-3 text-sm font-bold text-purple hover:bg-chip"
                      >
                        查看趋势
                      </Link>
                    </div>
                  </>
                ) : (
                  <div className="mt-3">
                    <p className="text-base font-bold text-purple">
                      还没有记录也没关系
                    </p>
                    <p className="mt-1.5 text-sm leading-relaxed text-ink">
                      日常生活打卡完全自选，不统计连续天数，也没有断签提醒。想记录睡眠、运动或心情观察时，随时可以记一笔。
                    </p>
                    <Link
                      href="/checkin"
                      className="mt-4 inline-flex min-h-11 w-full items-center justify-center rounded-md bg-purple px-4 text-sm font-bold text-cream hover:bg-purple-deep"
                    >
                      去记一笔日常
                    </Link>
                  </div>
                )}
              </div>
            </div>
          ) : null}

          {activeTab === "following" ? (
            <div>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-lg leading-snug text-purple">
                  我的关注（{followedAuthors.length}）
                </h3>
                {authorFilter ? (
                  <button
                    type="button"
                    onClick={() => {
                      selectAuthorFilter(null);
                      onClose();
                    }}
                    className="cursor-pointer text-xs font-bold text-purple underline"
                  >
                    恢复查看全部
                  </button>
                ) : null}
              </div>
              <p className="mt-1 text-xs leading-relaxed text-ink">
                点击同行者可只看 TA 的分享，不设粉丝排行。
              </p>

              {followedAuthors.length > 0 ? (
                <ul className="mt-4 space-y-2.5 p-0 list-none">
                  {followedAuthors.map((author) => {
                    const isSelected = authorFilter === author.id;
                    const count =
                      followerCounts[author.id] ?? author.initialFollowers;
                    return (
                      <li
                        key={author.id}
                        className={`flex items-center justify-between gap-2 rounded-lg border p-3 ${
                          isSelected
                            ? "border-2 border-purple bg-chip"
                            : "border-line bg-cream"
                        }`}
                      >
                        <button
                          type="button"
                          aria-pressed={isSelected}
                          onClick={() => handleSelectAuthor(author.id)}
                          className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 text-left"
                        >
                          <span
                            aria-hidden="true"
                            className="grid size-9 shrink-0 place-items-center rounded-full bg-paper text-sm font-bold text-purple ring-1 ring-line"
                          >
                            {author.initial}
                          </span>
                          <span className="min-w-0">
                            <span className="block truncate text-sm font-bold text-purple">
                              {author.displayName}
                            </span>
                            <span className="block text-xs text-ink">
                              粉丝 {count}
                              {isSelected ? " · 正在只看 TA" : ""}
                            </span>
                          </span>
                        </button>
                        <button
                          type="button"
                          aria-pressed="true"
                          onClick={() => toggleFollow(author.id)}
                          className="inline-flex min-h-9 shrink-0 cursor-pointer items-center rounded-md border border-line bg-paper px-3 text-xs font-bold text-ink hover:border-purple hover:text-purple"
                        >
                          已关注
                        </button>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <div className="mt-4 rounded-lg border border-line bg-cream p-4">
                  <p className="text-sm font-bold text-purple">
                    当前还没有关注同行者
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-ink">
                    在中央故事流中遇到让你产生共鸣的具名同行者时，可以点击「+
                    关注」，方便之后只看 TA 的更新。
                  </p>
                </div>
              )}
            </div>
          ) : null}
        </div>

        <div className="border-t border-line bg-cream px-5 py-3 text-xs font-bold text-ink">
          本次访问内存态 · 按 Esc 或点击左侧空白随时收起
        </div>
      </section>
    </div>
  );
}
