"use client";

export type CommunityDrawerTab = "compose" | "checkin" | "following";

interface CommunityFloatingDockProps {
  open: boolean;
  activeTab: CommunityDrawerTab;
  onSelectTab: (tab: CommunityDrawerTab) => void;
}

export function CommunityFloatingDock({
  open,
  activeTab,
  onSelectTab,
}: CommunityFloatingDockProps) {
  const composeActive = open && activeTab === "compose";
  const checkinActive = open && activeTab === "checkin";
  const followingActive = open && activeTab === "following";

  return (
    <aside
      aria-label="社区快捷悬浮入口"
      className="fixed right-3 top-1/2 z-30 flex -translate-y-1/2 flex-col items-center gap-3.5 sm:right-6"
    >
      <button
        type="button"
        aria-pressed={composeActive}
        aria-controls="community-tools-drawer"
        onClick={() => onSelectTab("compose")}
        className="group flex cursor-pointer flex-col items-center gap-1 focus-visible:rounded-xl"
      >
        <span
          aria-hidden="true"
          className={`grid size-12 place-items-center rounded-full border transition-transform group-hover:-translate-y-0.5 ${
            composeActive
              ? "border-yellow bg-purple-deep text-yellow shadow-md"
              : "border-purple bg-purple text-cream shadow-md group-hover:bg-purple-deep"
          }`}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            className="size-5"
          >
            <path d="M12 5v14M5 12h14" />
          </svg>
        </span>
        <span
          aria-hidden="true"
          className="rounded-full bg-cream/90 px-2 py-0.5 text-xs font-bold text-purple"
        >
          写经历
        </span>
        <span className="sr-only">写下我的真实经历</span>
      </button>

      <button
        type="button"
        aria-pressed={checkinActive}
        aria-controls="community-tools-drawer"
        onClick={() => onSelectTab("checkin")}
        className="group flex cursor-pointer flex-col items-center gap-1 focus-visible:rounded-xl"
      >
        <span
          aria-hidden="true"
          className={`grid size-12 place-items-center rounded-full border transition-transform group-hover:-translate-y-0.5 ${
            checkinActive
              ? "border-2 border-purple bg-chip text-purple shadow-md"
              : "border-line bg-paper text-purple shadow-sm group-hover:border-purple"
          }`}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="size-5"
          >
            <rect x="4" y="5" width="16" height="15" rx="2" />
            <path d="M8 3v4M16 3v4M4 10h16M9.5 15l1.8 1.8 3.5-3.6" />
          </svg>
        </span>
        <span
          aria-hidden="true"
          className="rounded-full bg-cream/90 px-2 py-0.5 text-xs font-bold text-ink"
        >
          打卡
        </span>
        <span className="sr-only">打开我的打卡情况侧边栏</span>
      </button>

      <button
        type="button"
        aria-pressed={followingActive}
        aria-controls="community-tools-drawer"
        onClick={() => onSelectTab("following")}
        className="group flex cursor-pointer flex-col items-center gap-1 focus-visible:rounded-xl"
      >
        <span
          aria-hidden="true"
          className={`grid size-12 place-items-center rounded-full border transition-transform group-hover:-translate-y-0.5 ${
            followingActive
              ? "border-2 border-purple bg-chip text-purple shadow-md"
              : "border-line bg-paper text-purple shadow-sm group-hover:border-purple"
          }`}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="size-5"
          >
            <circle cx="9.5" cy="8.5" r="3" />
            <path d="M4.5 18.5c0-2.8 2.2-4.5 5-4.5s5 1.7 5 4.5" />
            <circle cx="16.5" cy="9.5" r="2.2" />
            <path d="M16.5 14.2c1.8.2 3.2 1.4 3.4 3.5" />
          </svg>
        </span>
        <span
          aria-hidden="true"
          className="rounded-full bg-cream/90 px-2 py-0.5 text-xs font-bold text-ink"
        >
          关注
        </span>
        <span className="sr-only">打开我的关注列表侧边栏</span>
      </button>
    </aside>
  );
}
