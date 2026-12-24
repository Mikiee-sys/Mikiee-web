export type BadgeId =
  | "first-glimpse"
  | "streak-3"
  | "honest-mirror"
  | "gentle-return"
  | "night-owl-sleep"
  | "streak-7"
  | "gentle-cleanser"
  | "careful-observer"
  | "community-warmth"
  | "total-14"
  | "midnight-meteor"
  | "time-keeper"
  | "soft-pause"
  | "thirty-days-legend"
  | "poke-addict"
  | "indecisive-master"
  | "slacker-artist"
  | "microscope-detective"
  | "first-post"
  | "first-photo-post"
  | "first-reply"
  | "anonymous-treehole";

export type MedalMetal = "gold" | "rose" | "silver";
export type MedalEnamel = "cobalt" | "coral" | "jade" | "twilight" | "amber";
export type MedalShape = "coin" | "hex" | "rosette" | "ring" | "shield" | "octagon";
export type BadgeSeries = "里程碑" | "温柔彩蛋" | "隐藏限定" | "搞怪隐藏";

export interface SkinBadgeDef {
  id: BadgeId;
  title: string;
  subtitle: string;
  condition: string;
  series: BadgeSeries;
  imageSrc?: string;
  metal: MedalMetal;
  enamel: MedalEnamel;
  shape: MedalShape;
  backQuote: string;
  /** Secret blind-box badge: hides artwork & title behind a mystery seal until unlocked */
  isSecret?: boolean;
  /** Goofy / mischievous secret: intentionally gives ZERO unlock hint */
  noHint?: boolean;
  secretClue?: string;
  /** Threshold type for live progress calculation */
  goalKind: "streak" | "total" | "event";
  goalTarget?: number;
  defaultUnlockedDate?: string;
}

export const DEMO_YEAR = 2026;
export const DEMO_MONTH = 12; // 1-indexed (Dec 2026)
export const DEMO_TODAY_DAY = 19;

/**
 * Initial demo check-in days in Dec 2026:
 * Includes scattered early days (1, 2, 4, 7, 10) + a 5-day streak (14, 15, 16, 17, 18),
 * leaving today (19) ready to click so the user can feel streak +1 and unlock celebration.
 */
export const INITIAL_RECORDED_DAYS: number[] = [1, 2, 4, 7, 10, 14, 15, 16, 17, 18];

export const DEMO_BADGES: SkinBadgeDef[] = [
  {
    id: "first-glimpse",
    title: "初见微光",
    subtitle: "玫瑰金珐琅圆章",
    condition: "累计完成第 1 天记录",
    series: "里程碑",
    imageSrc: "/badges/first-glimpse.webp",
    metal: "rose",
    enamel: "coral",
    shape: "coin",
    backQuote: "真正的改变始于理解，你已经温柔地迈出了第一步。",
    goalKind: "total",
    goalTarget: 1,
    defaultUnlockedDate: "2026-12-01",
  },
  {
    id: "streak-3",
    title: "三日微光",
    subtitle: "香槟金钴蓝六角牌",
    condition: "连续记录 3 天",
    series: "里程碑",
    imageSrc: "/badges/streak-3.webp",
    metal: "gold",
    enamel: "cobalt",
    shape: "hex",
    backQuote: "连续三天的安静观察，让皮肤的细微节奏开始浮现。",
    goalKind: "streak",
    goalTarget: 3,
    defaultUnlockedDate: "2026-12-16",
  },
  {
    id: "honest-mirror",
    title: "诚实之镜",
    subtitle: "暖陶烤漆花瓣胸针",
    condition: "首次坦诚记下「不确定」或「说不清」",
    series: "温柔彩蛋",
    imageSrc: "/badges/honest-mirror.webp",
    metal: "rose",
    enamel: "coral",
    shape: "rosette",
    backQuote: "看不清时坦诚留白，比勉强填一个数字更接近真实。",
    goalKind: "event",
    defaultUnlockedDate: "2026-12-04",
  },
  {
    id: "gentle-return",
    title: "再次出发",
    subtitle: "玫瑰金晨曦双翼胸针",
    condition: "间隔几天留白后，重新回来记下一笔",
    series: "温柔彩蛋",
    imageSrc: "/badges/gentle-return.webp",
    metal: "rose",
    enamel: "coral",
    shape: "rosette",
    backQuote: "休息一下完全没关系，每次回来都是轻松的新起点。",
    goalKind: "event",
    defaultUnlockedDate: "2026-12-14",
  },
  {
    id: "night-owl-sleep",
    title: "好梦守护",
    subtitle: "曜银午夜星云月相圆章",
    condition: "累计记录 3 晚睡眠时长与醒来感受",
    series: "温柔彩蛋",
    imageSrc: "/badges/night-owl-sleep.webp",
    metal: "silver",
    enamel: "cobalt",
    shape: "coin",
    backQuote: "好好睡一觉的时候，皮肤也在安静地修复自己。",
    goalKind: "event",
    defaultUnlockedDate: "2026-12-17",
  },
  {
    id: "streak-7",
    title: "同行 7 天",
    subtitle: "琥珀金双环奖牌",
    condition: "连续记录 7 天",
    series: "里程碑",
    imageSrc: "/badges/streak-7.webp",
    metal: "gold",
    enamel: "amber",
    shape: "ring",
    backQuote: "一整周的温柔陪伴，不急于求成，只诚实地看见自己。",
    goalKind: "streak",
    goalTarget: 7,
  },
  {
    id: "gentle-cleanser",
    title: "水润微泡",
    subtitle: "铂金海盐蓝水滴胸针",
    condition: "首次记录「温和洁面」或「精简保湿」",
    series: "温柔彩蛋",
    imageSrc: "/badges/gentle-cleanser.webp",
    metal: "silver",
    enamel: "jade",
    shape: "shield",
    backQuote: "不过度清洁、不盲目叠加，给屏障留出呼吸的余地。",
    goalKind: "event",
  },
  {
    id: "careful-observer",
    title: "细心观察者",
    subtitle: "曜银青瓷盾徽",
    condition: "在趋势轴标记 1 次护肤变动",
    series: "温柔彩蛋",
    imageSrc: "/badges/careful-observer.webp",
    metal: "silver",
    enamel: "jade",
    shape: "shield",
    backQuote: "记下每一次温和的调整，让变化有迹可循，而不必靠猜。",
    goalKind: "event",
  },
  {
    id: "community-warmth",
    title: "同行微光",
    subtitle: "暖铜石榴红提灯菱形胸针",
    condition: "在无焦虑社区送出或收获 1 次「我也有过」共鸣",
    series: "温柔彩蛋",
    imageSrc: "/badges/community-warmth.webp",
    metal: "rose",
    enamel: "coral",
    shape: "rosette",
    backQuote: "原来我不是一个人，真诚的分享本身就有治愈的力量。",
    goalKind: "event",
  },
  {
    id: "total-14",
    title: "静谧 14 天",
    subtitle: "暮光紫金八角勋章",
    condition: "本月累计记录 14 天（允许中间留白）",
    series: "里程碑",
    imageSrc: "/badges/total-14.webp",
    metal: "gold",
    enamel: "twilight",
    shape: "octagon",
    backQuote: "十四次安静的停留，慢慢拼出只属于你自己的皮肤节奏。",
    goalKind: "total",
    goalTarget: 14,
  },
  {
    id: "midnight-meteor",
    title: "午夜流星",
    subtitle: "黑曜钛金星芒徽章",
    condition: "在 12 月日历点亮任意 2 个周末（周六 / 周日）",
    series: "隐藏限定",
    isSecret: true,
    secretClue: "暗号线索：在日历上点亮任意 2 个周末（周六或周日），捕捉静谧的周末星芒",
    imageSrc: "/badges/midnight-meteor.webp",
    metal: "silver",
    enamel: "cobalt",
    shape: "octagon",
    backQuote: "在无人打扰的静谧周末，把自己的节奏轻轻安放。",
    goalKind: "event",
  },
  {
    id: "time-keeper",
    title: "时光收藏家",
    subtitle: "复古香槟金怀表勋章",
    condition: "翻开陈列柜里任意 2 枚已收藏奖牌的背面铭文",
    series: "隐藏限定",
    isSecret: true,
    secretClue: "暗号线索：在陈列柜里翻看任意 2 枚已获得奖牌的背面铭文，细读留给自己的句子",
    imageSrc: "/badges/time-keeper.webp",
    metal: "gold",
    enamel: "amber",
    shape: "coin",
    backQuote: "愿意回头温柔细读自己的人，时间会悄悄回赠你笃定。",
    goalKind: "event",
  },
  {
    id: "soft-pause",
    title: "今天允许发呆",
    subtitle: "香槟金云朵陶瓷方章",
    condition: "主动取消日历里任意 1 天记录，给自己留白",
    series: "隐藏限定",
    isSecret: true,
    secretClue: "暗号线索：点击日历里任意已打卡的蓝格「取消记录」主动留白，即可触发隐藏彩蛋",
    imageSrc: "/badges/soft-pause.webp",
    metal: "gold",
    enamel: "cobalt",
    shape: "coin",
    backQuote: "允许自己今天什么都不做，也是照顾身心的一部分。",
    goalKind: "event",
  },
  {
    id: "thirty-days-legend",
    title: "月满星河",
    subtitle: "24K 黄金十二芒星限定大勋章",
    condition: "陈列柜累计点亮任意 7 枚奖牌（终极典藏召唤）",
    series: "隐藏限定",
    isSecret: true,
    secretClue: "暗号线索：陈列柜累计点亮任意 7 枚奖牌时，自动召唤这枚终极秘藏",
    imageSrc: "/badges/thirty-days-legend.webp",
    metal: "gold",
    enamel: "twilight",
    shape: "octagon",
    backQuote: "每一个被认真看见的日子，终将汇成只属于你的温柔星河。",
    goalKind: "event",
  },
  {
    id: "poke-addict",
    title: "手痒星人",
    subtitle: "防手欠烤漆创可贴胸针",
    condition: "忍不住连续戳了神秘封存印章 3 下",
    series: "搞怪隐藏",
    isSecret: true,
    noHint: true,
    metal: "rose",
    enamel: "coral",
    shape: "rosette",
    backQuote: "说了还没解锁还戳三下……下次手痒想挤痘的时候，来戳这个徽章，别戳脸！",
    goalKind: "event",
  },
  {
    id: "indecisive-master",
    title: "反悔大师",
    subtitle: "反复横跳镀金陀螺胸针",
    condition: "在日历上对同一天连续点来点去反悔两次",
    series: "搞怪隐藏",
    isSecret: true,
    noHint: true,
    metal: "gold",
    enamel: "amber",
    shape: "hex",
    backQuote: "记了又删、删了又记？放心，在纠结和反复横跳这件事上，你绝不是一个人。",
    goalKind: "event",
  },
  {
    id: "slacker-artist",
    title: "摸鱼艺术家",
    subtitle: "皇家镀金沙发土豆胸针",
    condition: "果断点下「重置」一键开启全新人生",
    series: "搞怪隐藏",
    isSecret: true,
    noHint: true,
    metal: "gold",
    enamel: "jade",
    shape: "coin",
    backQuote: "一键清空重来？懂了，今天主打一个“明天再说”的高级松弛感。",
    goalKind: "event",
  },
  {
    id: "microscope-detective",
    title: "显微镜侦探",
    subtitle: "银边十倍放大镜烤漆胸针",
    condition: "来回切换陈列柜筛选标签 3 次仔细端详",
    series: "搞怪隐藏",
    isSecret: true,
    noHint: true,
    metal: "silver",
    enamel: "twilight",
    shape: "shield",
    backQuote: "来回切了三次标签还盯着看——别拿十倍放大镜照毛孔啦，离镜子远半步就很好看！",
    goalKind: "event",
  },
  {
    id: "first-post",
    title: "破冰纸笺",
    subtitle: "香槟金折纸信笺珐琅胸针",
    condition: "在社区发布第 1 篇真实经历",
    series: "里程碑",
    metal: "gold",
    enamel: "coral",
    shape: "coin",
    backQuote: "把心里话说出来的那一刻，就已经不再是一个人。",
    goalKind: "event",
  },
  {
    id: "first-photo-post",
    title: "卸下滤镜",
    subtitle: "玫瑰金镜头光圈烤漆圆章",
    condition: "发布第 1 篇带图的真实分享",
    series: "温柔彩蛋",
    metal: "rose",
    enamel: "amber",
    shape: "rosette",
    backQuote: "敢于记录真实的自己，比任何精修图都更有力量。",
    goalKind: "event",
  },
  {
    id: "first-reply",
    title: "暗处灯塔",
    subtitle: "银边海蓝灯塔微光胸针",
    condition: "在社区发出第 1 条同行留言鼓励",
    series: "温柔彩蛋",
    metal: "silver",
    enamel: "twilight",
    shape: "shield",
    backQuote: "你随手写下的一句理解，可能刚好接住了另一个焦虑的夜晚。",
    goalKind: "event",
  },
  {
    id: "anonymous-treehole",
    title: "匿名树洞",
    subtitle: "翡翠烤漆静谧树洞隐藏章",
    condition: "用匿名方式在社区写下一次分享",
    series: "隐藏限定",
    isSecret: true,
    secretClue: "暗号线索：不留名字，也可以安心倾诉一次",
    metal: "gold",
    enamel: "jade",
    shape: "octagon",
    backQuote: "不需要露脸，也不必先变好，真实本身就有价值。",
    goalKind: "event",
  },
];

export interface CalendarCell {
  day: number | null;
  isToday: boolean;
  isFuture: boolean;
}

/** Build Monday-first calendar grid for a given year & 1-indexed month. */
export function buildMonthCalendar(
  year: number,
  month: number,
  todayDay: number,
): CalendarCell[] {
  const firstDow = new Date(year, month - 1, 1).getDay(); // 0=Sun..6=Sat
  const leadingBlanks = (firstDow + 6) % 7; // Monday = 0
  const daysInMonth = new Date(year, month, 0).getDate();
  const cells: CalendarCell[] = [];

  for (let i = 0; i < leadingBlanks; i += 1) {
    cells.push({ day: null, isToday: false, isFuture: false });
  }
  for (let d = 1; d <= daysInMonth; d += 1) {
    cells.push({
      day: d,
      isToday: d === todayDay,
      isFuture: d > todayDay,
    });
  }
  return cells;
}

/**
 * Compute current consecutive streak ending at todayDay (or yesterday if today isn't logged yet).
 */
export function computeCurrentStreak(
  recordedDays: Set<number>,
  todayDay: number,
): number {
  let cursor = recordedDays.has(todayDay) ? todayDay : todayDay - 1;
  let streak = 0;
  while (cursor >= 1 && recordedDays.has(cursor)) {
    streak += 1;
    cursor -= 1;
  }
  return streak;
}

export interface NextBadgeProgress {
  badge: SkinBadgeDef;
  current: number;
  target: number;
  remaining: number;
  percent: number;
}

export function computeNextBadgeProgress(
  badges: SkinBadgeDef[],
  unlockedIds: Set<BadgeId>,
  streak: number,
  total: number,
): NextBadgeProgress | null {
  const candidates = badges
    .filter((b) => !unlockedIds.has(b.id) && b.goalTarget != null)
    .map((b) => {
      const current = b.goalKind === "streak" ? streak : total;
      const target = b.goalTarget ?? 1;
      const remaining = Math.max(0, target - current);
      const percent = Math.min(100, Math.round((current / target) * 100));
      return { badge: b, current, target, remaining, percent };
    })
    .sort((a, b) => a.remaining - b.remaining);

  return candidates[0] ?? null;
}

export function formatDemoDate(day: number): string {
  const mm = String(DEMO_MONTH).padStart(2, "0");
  const dd = String(day).padStart(2, "0");
  return `${DEMO_YEAR}-${mm}-${dd}`;
}
