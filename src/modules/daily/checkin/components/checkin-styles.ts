/** `/checkin` 区块私有样式常量（Apple Liquid Glass），全部引用 `src/app/globals.css` 语义 Token。 */

export const checkinCardClass =
  "scroll-mt-28 rounded-2xl bg-surface p-5 ring-1 ring-black/[0.05] shadow-[0_1px_3px_rgba(0,0,0,0.04),0_8px_24px_rgba(0,0,0,0.03)] sm:p-6";

export const optionalCardClosedClass =
  "scroll-mt-28 rounded-2xl border border-dashed border-black/[0.12] bg-surface/75 p-5 backdrop-blur-xl transition-all duration-200 hover:border-primary/40 sm:p-6";

export const optionalCardOpenClass =
  "scroll-mt-28 rounded-2xl bg-surface p-5 ring-1 ring-black/[0.05] shadow-[0_1px_3px_rgba(0,0,0,0.04),0_8px_24px_rgba(0,0,0,0.03)] sm:p-6";

export const chipClass =
  "optical-glass-btn inline-flex min-h-10 cursor-pointer items-center rounded-full px-4 py-2 text-[0.9375rem] font-medium tracking-[-0.01em] text-ink";

export const chipActiveClass =
  "inline-flex min-h-10 cursor-pointer items-center rounded-full bg-mist px-4 py-2 text-[0.9375rem] font-semibold tracking-[-0.01em] text-primary ring-1 ring-primary/35 shadow-[0_2px_10px_rgba(0,102,204,0.12),inset_0_1px_0_rgba(255,255,255,0.85)] transition-all duration-200 active:scale-[0.96]";

export const altChipClass =
  "inline-flex min-h-10 cursor-pointer items-center rounded-full border border-dashed border-black/[0.14] bg-black/[0.025] px-4 py-2 text-[0.9375rem] text-ink-muted transition-all duration-200 hover:border-primary/40 hover:text-ink active:scale-[0.96]";

export const altChipActiveClass =
  "inline-flex min-h-10 cursor-pointer items-center rounded-full bg-accent-soft px-4 py-2 text-[0.9375rem] font-semibold text-ink ring-1 ring-accent/40 shadow-soft transition-all duration-200 active:scale-[0.96]";

export const inputClass =
  "min-h-11 rounded-full border border-black/[0.08] bg-canvas/85 px-4 text-ink tabular-nums shadow-[inset_0_1px_2px_rgba(0,0,0,0.04)] transition-all focus:border-primary focus:bg-surface";

export const helperTextClass = "text-[0.875rem] leading-relaxed text-ink-muted";

export const statusBadgeIdleClass =
  "inline-flex shrink-0 items-center rounded-full bg-black/[0.045] px-3 py-1 text-xs font-medium text-ink-muted";

export const statusBadgeFilledClass =
  "inline-flex shrink-0 items-center rounded-full bg-mist px-3 py-1 text-xs font-semibold text-primary ring-1 ring-primary/15";
