/** Anti-anxiety peer community copy, seed stories, and pure helpers. */

import { MOOD_LABEL, type CheckinRecord } from "@/modules/daily";

export type PostNature = "life_note" | "skincare_feel" | "medical_visit";

export type IdentityMode = "anonymous" | "nickname";

export type ReactionKey = "empathy" | "authentic" | "pace";

export interface CommunityReply {
  id: string;
  author: string;
  isMine?: boolean;
  body: string;
  timeLabel: string;
}

export interface CommunityAuthorProfile {
  id: string;
  displayName: string;
  initial: string;
  initialFollowers: number;
}

/** Reserved media attachment schema for future image + frosted blur support. */
export interface CommunityPostMedia {
  id: string;
  alt: string;
  previewUrl?: string;
  blurredByDefault: boolean;
}

export interface CheckinCardSnapshot {
  totalDays: number;
  dateLabel: string;
  sleepText: string;
  exerciseText: string;
  moodText: string;
}

export interface CommunityPost {
  id: string;
  /** Present for named peer authors eligible for follow/follower sync; omitted for pure anonymous or self posts. */
  authorId?: string;
  author: string;
  identityMode: IdentityMode;
  isMine?: boolean;
  /** True when the story mentions noticeable recovery progress (used by the comfort toggle). */
  isProgressPost?: boolean;
  nature: PostNature;
  title: string;
  body: string[];
  checkinSummary?: string;
  /** Reserved for future photo attachments with default frosted-glass blur. */
  media?: CommunityPostMedia[];
  timeLabel: string;
  reactions: Record<ReactionKey, number>;
  myReactions: ReactionKey[];
  replies: CommunityReply[];
}

export const COMMUNITY_AUTHORS: CommunityAuthorProfile[] = [
  {
    id: "pear",
    displayName: "匿名同行者 · 梨子",
    initial: "梨",
    initialFollowers: 24,
  },
  {
    id: "zhou",
    displayName: "记录中的小周",
    initial: "周",
    initialFollowers: 31,
  },
  {
    id: "ashu",
    displayName: "阿树",
    initial: "树",
    initialFollowers: 19,
  },
];

export const INITIAL_FOLLOWED_AUTHOR_IDS: string[] = [];

export function findCommunityAuthor(
  authorId: string | null | undefined,
): CommunityAuthorProfile | undefined {
  if (!authorId) return undefined;
  return COMMUNITY_AUTHORS.find((author) => author.id === authorId);
}

export const NATURE_META: Record<
  PostNature,
  { label: string; boundaryNote?: string }
> = {
  life_note: {
    label: "个人生活记录",
  },
  skincare_feel: {
    label: "护肤使用感受 · 非种草推荐",
    boundaryNote:
      "科学边界提示：此处仅为个人使用主观感受，肤质与耐受度因人而异，不构成产品推荐。",
  },
  medical_visit: {
    label: "就医过程记录 · 非医疗建议",
    boundaryNote:
      "科学边界提示：此处仅为个人看诊经历记录，具体用药与治疗方案请务必遵从皮肤科医生指导。",
  },
};

export const REACTION_META: {
  key: ReactionKey;
  label: string;
  activeLabel: string;
}[] = [
  {
    key: "empathy",
    label: "感同身受",
    activeLabel: "已回应：感同身受",
  },
  {
    key: "authentic",
    label: "谢谢你的真实",
    activeLabel: "已回应：谢谢你的真实",
  },
  {
    key: "pace",
    label: "按自己的节奏来",
    activeLabel: "已回应：按自己的节奏来",
  },
];

export const WRITING_PROMPTS: {
  label: string;
  nature: PostNature;
  titlePlaceholder: string;
  starter: string;
}[] = [
  {
    label: "最近反复冒痘时的真实心情",
    nature: "life_note",
    titlePlaceholder: "例如：下巴又冒了两颗红肿痘，今天试着不责怪自己",
    starter:
      "这几天皮肤的状态是：\n\n最让我有压力的一个瞬间：\n\n今天我对自己做的一件温和小事：",
  },
  {
    label: "记一次没起效或踩坑的尝试",
    nature: "skincare_feel",
    titlePlaceholder: "例如：跟风叠加猛药翻车后，我停掉了多余步骤",
    starter:
      "当时的皮肤情况：\n\n我尝试了什么、出现了什么反应：\n\n现在回头看，想提醒同路人注意的一点：",
  },
  {
    label: "看皮肤科或复诊后的整理",
    nature: "medical_visit",
    titlePlaceholder: "例如：第一次去正规皮肤科挂号，比想象中踏实很多",
    starter:
      "促使我去挂号的原因：\n\n医生帮我厘清的一个误区（仅个人记录，非处方建议）：\n\n接下来准备怎么配合观察：",
  },
];

export const QUICK_REPLIES: string[] = [
  "读完觉得不那么孤单了，谢谢你愿意如实写下来。",
  "我最近也在反复期，我们一起慢慢来，不用催自己立刻变好。",
  "谢谢你把没起效的过程也讲出来，这比完美攻略更有参考价值。",
  "今天能好好吃饭、少照一次放大镜，就已经很棒了。",
];

export const COMMUNITY_PACT = [
  {
    title: "不设热榜，不做皮肤状态比较",
    detail: "这里没有点赞排行榜，也不鼓励惊悚式「烂脸/换头」对比。每一种皮肤状态都平等展示。",
  },
  {
    title: "真实比完美更有价值，允许停滞与反复",
    detail: "你可以分享踩坑、停滞期或还没好转的日常，不需要等到「战痘成功」才有资格开口。",
  },
  {
    title: "区分个人体验与医疗建议，拒绝广告种草",
    detail: "不把巧合当成因果，不替他人开药方，不用未经证实的偏方或带货话术制造焦虑。",
  },
] as const;

export const SEED_POSTS: CommunityPost[] = [];

export function filterPosts(
  posts: CommunityPost[],
  comfortOnly: boolean,
  authorId: string | null = null,
): CommunityPost[] {
  return posts.filter((post) => {
    if (authorId && post.authorId !== authorId) {
      return false;
    }
    if (comfortOnly && post.isProgressPost) {
      return false;
    }
    return true;
  });
}

function formatMonthDay(localDate: string): string {
  const [, month, day] = localDate.split("-");
  const m = Number(month);
  const d = Number(day);
  if (!Number.isFinite(m) || !Number.isFinite(d)) return localDate;
  return `${m} 月 ${d} 日`;
}

/** Formats the latest session check-in into explicit three-state rows (missing !== 0). */
export function buildLatestCheckinSnapshot(
  records: CheckinRecord[],
): CheckinCardSnapshot | null {
  const latest = records[records.length - 1];
  if (!latest) return null;

  let sleepText = "本次未填";
  if (latest.sleep) {
    const mins =
      latest.sleep.minutes > 0 ? ` ${latest.sleep.minutes} 分` : "";
    sleepText = `${latest.sleep.hours} 小时${mins}`;
  }

  let exerciseText = "本次未填";
  if (latest.exercise) {
    if (latest.exercise.status === "yes") {
      const total = latest.exercise.items.reduce(
        (sum, item) => sum + item.minutes,
        0,
      );
      exerciseText = total > 0 ? `有运动（${total} 分钟）` : "有运动";
    } else if (latest.exercise.status === "no") {
      exerciseText = "当天未运动";
    } else if (latest.exercise.status === "unclear") {
      exerciseText = "说不清";
    }
  }

  let moodText = "本次未填";
  if (latest.mood) {
    if (latest.mood.tags.length > 0) {
      moodText = latest.mood.tags.map((tag) => MOOD_LABEL[tag]).join("、");
    } else if (latest.mood.unclear) {
      moodText = "暂时说不清";
    } else if (latest.mood.declined) {
      moodText = "暂不回答";
    }
  }

  return {
    totalDays: records.length,
    dateLabel: formatMonthDay(latest.localDate),
    sleepText,
    exerciseText,
    moodText,
  };
}

/** Formats the latest session check-in into an optional single-line note for a new post. */
export function formatCheckinInlineSummary(
  records: CheckinRecord[],
): string | null {
  const snapshot = buildLatestCheckinSnapshot(records);
  if (!snapshot) return null;
  const parts: string[] = [snapshot.dateLabel];
  if (snapshot.sleepText !== "本次未填") {
    parts.push(`睡眠 ${snapshot.sleepText}`);
  }
  if (snapshot.exerciseText !== "本次未填") {
    parts.push(`运动：${snapshot.exerciseText}`);
  }
  if (snapshot.moodText !== "本次未填") {
    parts.push(`心情：${snapshot.moodText}`);
  }
  return `来自本次访问自选打卡：${parts.join(" · ")}`;
}
