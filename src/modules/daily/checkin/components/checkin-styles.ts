/** `/checkin` 区块私有样式常量，全部引用 `src/app/globals.css` 语义 Token。 */

export const checkinCardClass =
  "scroll-mt-28 rounded-2xl border border-line bg-paper p-5 shadow-card sm:p-6";

export const optionalCardClosedClass =
  "scroll-mt-28 rounded-2xl border border-dashed border-line bg-paper/80 p-5 transition-colors hover:border-purple/40 sm:p-6";

export const optionalCardOpenClass =
  "scroll-mt-28 rounded-2xl border border-line bg-paper p-5 shadow-card sm:p-6";

export const chipClass =
  "inline-flex min-h-11 cursor-pointer items-center rounded-full border border-line bg-paper px-4 py-2 text-[0.95rem] text-ink transition-colors hover:border-purple/40 hover:bg-chip/60";

export const chipActiveClass =
  "inline-flex min-h-11 cursor-pointer items-center rounded-full border border-purple bg-chip px-4 py-2 text-[0.95rem] font-bold text-purple shadow-soft";

export const altChipClass =
  "inline-flex min-h-11 cursor-pointer items-center rounded-full border border-dashed border-line bg-cream/70 px-4 py-2 text-[0.95rem] text-muted transition-colors hover:border-purple/40 hover:text-ink";

export const altChipActiveClass =
  "inline-flex min-h-11 cursor-pointer items-center rounded-full border border-purple bg-chip px-4 py-2 text-[0.95rem] font-bold text-purple shadow-soft";

export const inputClass =
  "min-h-12 rounded-xl border border-line bg-cream/70 px-3.5 text-ink transition-colors focus:border-purple focus:bg-paper";

export const helperTextClass = "text-sm leading-relaxed text-muted";

export const statusBadgeIdleClass =
  "inline-flex shrink-0 items-center rounded-full bg-cream px-2.5 py-0.5 text-xs font-medium text-muted";

export const statusBadgeFilledClass =
  "inline-flex shrink-0 items-center rounded-full bg-chip px-2.5 py-0.5 text-xs font-bold text-purple";
