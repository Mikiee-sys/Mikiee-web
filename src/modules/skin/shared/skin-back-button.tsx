"use client";

import { useRouter } from "next/navigation";
import { quietLinkClass } from "@/shared/content/ui";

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
      className={`${quietLinkClass} bg-paper ${className}`}
    >
      {label}
    </button>
  );
}
