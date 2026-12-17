/** Anti-anxiety peer community copy, seed stories, and pure helpers. */

import { MOOD_LABEL, type CheckinRecord } from "@/modules/daily";

export type CommunityTopic =
  | "plateau"
  | "pitfall"
  | "medical"
  | "mindset"
  | "gentle_progress";

export type TopicFilter = "all" | CommunityTopic;

export type PostNature = "life_note" | "skincare_feel" | "medical_visit";

export type IdentityMode = "anonymous" | "nickname";

export type ReactionKey = "empathy" | "authentic" | "pace";

export type SkinContextTag =
  | "闭口反复"
  | "红肿痘期"
  | "脓包恢复中"
  | "屏障修护"
  | "痘印观察"
  | "规律就医中"
  | "少照镜子练习"
  | "作息调整中";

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
  topic: CommunityTopic;
  nature: PostNature;
  title: string;
  body: string[];
  contextTags: SkinContextTag[];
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

export const INITIAL_FOLLOWED_AUTHOR_IDS: string[] = ["pear", "zhou"];

export function findCommunityAuthor(
  authorId: string | null | undefined,
): CommunityAuthorProfile | undefined {
  if (!authorId) return undefined;
  return COMMUNITY_AUTHORS.find((author) => author.id === authorId);
}

export const TOPIC_ITEMS: {
  id: TopicFilter;
  label: string;
  description: string;
}[] = [
  {
    id: "all",
    label: "全部经历",
    description: "按时间平静呈现，不设热榜，不按热度排序。",
  },
  {
    id: "plateau",
    label: "反复与停滞期",
    description: "暂时没有好转、甚至反复冒痘的时刻，也值得被好好倾听。",
  },
  {
    id: "pitfall",
    label: "踩坑与试错",
    description: "记下没起效或弄巧成拙的真实过程，帮同路人少走弯路。",
  },
  {
    id: "medical",
    label: "就医与科学探索",
    description: "记录看诊经过与观察体会，区分个人感受与专业医疗建议。",
  },
  {
    id: "mindset",
    label: "日常接纳与相处",
    description: "放下放大镜和完美标准，练习把注意力还给生活本身。",
  },
  {
    id: "gentle_progress",
    label: "慢节奏恢复",
    description: "不谈速效奇迹，只记漫长周期里一点点真实的波动与缓和。",
  },
];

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

export const CONTEXT_TAG_OPTIONS: SkinContextTag[] = [
  "闭口反复",
  "红肿痘期",
  "脓包恢复中",
  "屏障修护",
  "痘印观察",
  "规律就医中",
  "少照镜子练习",
  "作息调整中",
];

export const WRITING_PROMPTS: {
  label: string;
  topic: CommunityTopic;
  nature: PostNature;
  titlePlaceholder: string;
  starter: string;
}[] = [
  {
    label: "最近反复冒痘时的真实心情",
    topic: "plateau",
    nature: "life_note",
    titlePlaceholder: "例如：下巴又冒了两颗红肿痘，今天试着不责怪自己",
    starter:
      "这几天皮肤的状态是：\n\n最让我有压力的一个瞬间：\n\n今天我对自己做的一件温和小事：",
  },
  {
    label: "记一次没起效或踩坑的尝试",
    topic: "pitfall",
    nature: "skincare_feel",
    titlePlaceholder: "例如：跟风叠加猛药翻车后，我停掉了多余步骤",
    starter:
      "当时的皮肤情况：\n\n我尝试了什么、出现了什么反应：\n\n现在回头看，想提醒同路人注意的一点：",
  },
  {
    label: "看皮肤科或复诊后的整理",
    topic: "medical",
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

export const SEED_POSTS: CommunityPost[] = [
  {
    id: "seed-plateau-1",
    authorId: "pear",
    author: "匿名同行者 · 梨子",
    identityMode: "nickname",
    topic: "plateau",
    nature: "life_note",
    title: "明明早睡了三周，左脸颊还是冒了两颗红肿痘，但这次我没熬夜搜攻略",
    body: [
      "以前只要一早醒来摸到新鼓起来的硬包，我第一反应就是自责：是不是昨晚喝了牛奶？是不是枕套没换？然后花两个小时在手机上搜各种帖子，越看越慌。",
      "这三周其实睡眠比上个月规律很多，但生理期前左脸颊还是如期冒了两颗。沮丧肯定是有的，照镜子的时候还是会叹气。不过今天出门前，我把浴室的十倍放大镜收进了抽屉里，只涂了平时温和的保湿乳和防晒就去上班了。",
      "想在这里记一笔：认真生活不等于皮肤必须立刻给满分反馈。哪怕这周没有好转，我也已经很好地照顾了自己。",
    ],
    contextTags: ["红肿痘期", "作息调整中", "少照镜子练习"],
    checkinSummary: "近期自选观察：连续记录睡眠与心情，发现紧张感下降比消肿更早出现",
    timeLabel: "示例分享 · 昨天傍晚",
    reactions: { empathy: 18, authentic: 14, pace: 21 },
    myReactions: [],
    replies: [
      {
        id: "reply-seed-1",
        author: "匿名同行者",
        body: "「收起十倍放大镜」真的太有共鸣了！退后半米正常社交距离看，其实远没有放大镜里那么吓人。",
        timeLabel: "示例留言",
      },
      {
        id: "reply-seed-2",
        author: "慢半拍的阿禾",
        body: "生理期前后的波动真的很常见，没有报复性熬夜搜偏方已经是很大的进步了，抱抱你。",
        timeLabel: "示例留言",
      },
    ],
  },
  {
    id: "seed-pitfall-2",
    author: "匿名同行者",
    identityMode: "anonymous",
    topic: "pitfall",
    nature: "skincare_feel",
    title: "记录一次心急踩坑：同时叠加两种去闭口产品，结果两颊泛红刺痛了半个月",
    body: [
      "前阵子额头和下巴闭口很密，看着社交平台上的「七天平滑教程」心动了，没建立耐受就早晚交替用高浓度酸类和去角质棉片，还每天敷清洁泥膜。",
      "第四天开始洗脸像针扎一样疼，原本不长痘的颧骨也起了一片细小红疹。停掉所有功效产品、只用温水洗脸加基础保湿霜整整两周，刺痛感才慢慢退下去，闭口其实一颗也没少。",
      "把这段失败经历写出来，是想给同样心急的朋友提个醒：皮肤代谢有自己的生理周期，猛药叠加往往先伤屏障。不确定怎么处理的时候，真的不如先停手观察。",
    ],
    contextTags: ["闭口反复", "屏障修护"],
    timeLabel: "示例分享 · 2 天前",
    reactions: { empathy: 24, authentic: 29, pace: 15 },
    myReactions: [],
    replies: [
      {
        id: "reply-seed-3",
        author: "匿名同行者 · 北北",
        body: "我也干过一模一样的事……把屏障作薄之后修复花的时间翻倍，谢谢你真实写出来提醒大家。",
        timeLabel: "示例留言",
      },
    ],
  },
  {
    id: "seed-medical-3",
    authorId: "zhou",
    author: "记录中的小周",
    identityMode: "nickname",
    topic: "medical",
    nature: "medical_visit",
    title: "拖了大半年终于去挂了公立医院皮肤科，最大的收获是停止了自我猜测",
    body: [
      "之前总觉得「长几颗痘而已，至于去医院吗」，自己买过七八瓶祛痘精华，加起来比挂号费贵得多，还一直分不清下巴到底是闭口还是真菌感染。",
      "真正坐到诊室里其实只有十分钟，医生看了看分布、问了作息和既往外用药，很平静地告诉我这是寻常痤疮的常见反复周期，预期要按月观察而不是按天计算，还交代了外用药初期局部干燥脱屑的应对方式。",
      "走出医院的时候心里特别踏实——不是因为脸马上好了，而是终于不用每天自己当侦探瞎猜了。如果困扰已经持续很久，找专业医生聊一次真的能省下很多心理内耗。",
    ],
    contextTags: ["规律就医中", "闭口反复"],
    timeLabel: "示例分享 · 4 天前",
    reactions: { empathy: 16, authentic: 26, pace: 19 },
    myReactions: [],
    replies: [
      {
        id: "reply-seed-4",
        author: "匿名同行者",
        body: "「按月观察而不是按天计算」这句话太重要了，我以前每天早晚盯镜子真的把自己盯得好累。",
        timeLabel: "示例留言",
      },
    ],
  },
  {
    id: "seed-mindset-4",
    author: "匿名同行者",
    identityMode: "anonymous",
    topic: "mindset",
    nature: "life_note",
    title: "带着没消退的痘印去参加了朋友聚餐，发现大家记得的只有那天的笑声",
    body: [
      "上周末本来差点因为右脸颊一片深红色痘印推掉老朋友的聚餐，临出门换了三次口罩，心里一直预设别人落座第一眼就会盯着我的脸看。",
      "结果坐下来聊起近况、分吃热气腾腾的砂锅粥，整晚根本没有人提起皮肤半个字。回家路上吹着晚风突然意识到，过去半年我因为脸上的痘痘推掉了好几次散步和拍照，把生活缩得越来越小。",
      "皮肤还在慢慢恢复中，但我想先恢复正常见朋友、正常晒太阳的生活了。",
    ],
    contextTags: ["痘印观察", "少照镜子练习"],
    timeLabel: "示例分享 · 5 天前",
    reactions: { empathy: 31, authentic: 22, pace: 25 },
    myReactions: [],
    replies: [],
  },
  {
    id: "seed-progress-5",
    authorId: "ashu",
    author: "阿树",
    identityMode: "nickname",
    topic: "gentle_progress",
    nature: "life_note",
    title: "不追求「零瑕疵」之后，反而看清了这两个月细微的缓和",
    body: [
      "翻看自己前阵子记下的状态：那时候鼻翼和额头经常有按着疼的脓包痘，现在虽然还有几颗闭口和浅痘印，但疼痛发炎的次数确实比上个月少了。",
      "以前只要脸上还有一颗痘，我就会觉得「完全没好、前功尽弃」；现在学会分开看每个区域和每种类型，才发现恢复本来就是进两步、退一步的曲线，不是一键清零。",
      "如果你今天正处在退一步的那几天，请一定别否定自己前面走过的路。",
    ],
    contextTags: ["脓包恢复中", "痘印观察", "规律就医中"],
    checkinSummary: "近期自选观察：把「没完全清零」改成「发炎疼痛减少」后，记录不再那么焦虑",
    timeLabel: "示例分享 · 1 周前",
    reactions: { empathy: 15, authentic: 20, pace: 23 },
    myReactions: [],
    replies: [
      {
        id: "reply-seed-5",
        author: "匿名同行者",
        body: "「进两步、退一步的曲线」说得太准了，谢谢这段温和的提醒。",
        timeLabel: "示例留言",
      },
    ],
  },
];

export function filterPosts(
  posts: CommunityPost[],
  topic: TopicFilter,
  comfortOnly: boolean,
  authorId: string | null = null,
): CommunityPost[] {
  return posts.filter((post) => {
    if (authorId && post.authorId !== authorId) {
      return false;
    }
    if (comfortOnly && post.topic === "gentle_progress") {
      return false;
    }
    if (topic !== "all" && post.topic !== topic) {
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
