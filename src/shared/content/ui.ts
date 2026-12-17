/** Short functional labels for navigation and controls. */

export const labels = {
  skip: "跳到主要内容",
  values: "价值观",
  philosophy: "理念",
  next: "后续页面",
  start: "开始皮肤档案",
  building: "建设中",
  close: "关闭",
  top: "返回顶部",
  nav: "导航",
} as const;

export const stages = [
  "初次皮肤档案",
  "痘痘日常记录",
  "生活与护肤日志",
  "趋势与关联",
] as const;

export const primaryButtonClass =
  "inline-flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-primary px-5 py-2.5 text-[0.9375rem] font-medium tracking-[-0.01em] text-surface shadow-[0_1px_2px_rgba(0,0,0,0.08),0_4px_12px_rgba(0,102,204,0.18)] transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:bg-primary-hover active:scale-[0.96] active:duration-90";

export const quietLinkClass =
  "optical-glass-btn inline-flex min-h-11 cursor-pointer items-center justify-center gap-1.5 px-5 py-2.5 text-[0.9375rem] font-medium tracking-[-0.01em] text-ink";

export const ghostButtonClass =
  "inline-flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-full px-3.5 text-[0.9375rem] font-medium tracking-[-0.01em] text-ink-muted transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:bg-black/[0.05] hover:text-ink active:scale-[0.96] active:duration-90";

export function trackOpticalGlare(event: {
  currentTarget: HTMLElement;
  clientX: number;
  clientY: number;
}) {
  const rect = event.currentTarget.getBoundingClientRect();
  event.currentTarget.style.setProperty("--mx", `${event.clientX - rect.left}px`);
  event.currentTarget.style.setProperty("--my", `${event.clientY - rect.top}px`);
}
