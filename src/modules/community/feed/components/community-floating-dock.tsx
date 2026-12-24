"use client";

import { trackOpticalGlare } from "@/shared/content/ui";

export type CommunityDrawerTab = "compose" | "checkin" | "following";

interface CommunityFloatingDockProps {
  open: boolean;
  activeTab: CommunityDrawerTab;
  onSelectTab: (tab: CommunityDrawerTab) => void;
}

const orbBaseClass =
  "optical-glass-orb grid size-10 place-items-center transition-all duration-200 ease-[cubic-bezier(0.34,1.56,0.64,1)] md:size-12";
const orbActiveClass =
  "grid size-10 place-items-center rounded-full bg-mist text-primary ring-1 ring-primary/40 shadow-[0_6px_20px_rgba(0,113,227,0.18),inset_0_1px_0_rgba(255,255,255,0.92)] backdrop-blur-xl transition-all duration-200 ease-[cubic-bezier(0.34,1.56,0.64,1)] md:size-12";
const labelClass =
  "rounded-full bg-surface/80 px-2 py-0.5 text-[11px] font-medium text-ink-muted ring-1 ring-black/[0.05] backdrop-blur-md transition-colors group-hover:text-ink";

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
      className="fixed inset-x-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-30 mx-auto flex max-w-xs items-center justify-around gap-2 rounded-full border border-white/75 bg-surface/70 px-3 py-2 shadow-[0_10px_30px_rgba(27,36,50,0.09),inset_0_1px_0_rgba(255,255,255,0.9)] backdrop-blur-2xl backdrop-saturate-180 md:inset-x-auto md:bottom-auto md:right-6 md:top-1/2 md:mx-0 md:max-w-none md:-translate-y-1/2 md:flex-col md:gap-3.5 md:rounded-[28px] md:px-2.5 md:py-3.5"
    >
      <button
        type="button"
        aria-pressed={composeActive}
        aria-controls="community-tools-drawer"
        onPointerMove={trackOpticalGlare}
        onClick={() => onSelectTab("compose")}
        className="group flex cursor-pointer items-center gap-1.5 focus-visible:rounded-full md:flex-col md:gap-1"
      >
        <span
          aria-hidden="true"
          className={composeActive ? orbActiveClass : `${orbBaseClass} text-primary`}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            className="size-5"
          >
            <path d="M12 5v14M5 12h14" />
          </svg>
        </span>
        <span aria-hidden="true" className={labelClass}>
          写经历
        </span>
        <span className="sr-only">写下我的真实经历</span>
      </button>

      <button
        type="button"
        aria-pressed={checkinActive}
        aria-controls="community-tools-drawer"
        onPointerMove={trackOpticalGlare}
        onClick={() => onSelectTab("checkin")}
        className="group flex cursor-pointer items-center gap-1.5 focus-visible:rounded-full md:flex-col md:gap-1"
      >
        <span
          aria-hidden="true"
          className={checkinActive ? orbActiveClass : `${orbBaseClass} text-ink`}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="size-5"
          >
            <rect x="4" y="5" width="16" height="15" rx="3" />
            <path d="M8 3v4M16 3v4M4 10h16M9.5 15l1.8 1.8 3.5-3.6" />
          </svg>
        </span>
        <span aria-hidden="true" className={labelClass}>
          打卡
        </span>
        <span className="sr-only">打开我的打卡情况侧边栏</span>
      </button>

      <button
        type="button"
        aria-pressed={followingActive}
        aria-controls="community-tools-drawer"
        onPointerMove={trackOpticalGlare}
        onClick={() => onSelectTab("following")}
        className="group flex cursor-pointer items-center gap-1.5 focus-visible:rounded-full md:flex-col md:gap-1"
      >
        <span
          aria-hidden="true"
          className={followingActive ? orbActiveClass : `${orbBaseClass} text-ink`}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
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
        <span aria-hidden="true" className={labelClass}>
          关注
        </span>
        <span className="sr-only">打开我的关注列表侧边栏</span>
      </button>
    </aside>
  );
}
