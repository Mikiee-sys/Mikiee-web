"use client";

import { useRouter } from "next/navigation";
import { trackOpticalGlare } from "@/shared/content/ui";

export function SkinBackButton({
  label = "← 返回上一页",
  fallbackHref = "/skin",
  className = "",
}: {
  label?: string;
  fallbackHref?: string;
  className?: string;
}) {
  const router = useRouter();

  function handleBack() {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
      return;
    }
    router.push(fallbackHref);
  }

  return (
    <button
      type="button"
      onClick={handleBack}
      onPointerMove={trackOpticalGlare}
      className={`optical-glass-btn group inline-flex min-h-10 cursor-pointer items-center gap-1.5 px-4 py-1.5 text-[0.875rem] font-medium tracking-[-0.01em] text-ink ${className}`}
    >
      <span>{label}</span>
    </button>
  );
}
