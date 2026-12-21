import type { Metadata } from "next";
import { BadgeShowcase } from "@/modules/skin";
import { PlaceFrame } from "@/shared/components/place-frame";

export const metadata: Metadata = {
  title: "徽章陈列柜 · 金属珐琅与打卡日历",
};

export default function BadgesDemoPage() {
  return (
    <PlaceFrame title="打卡日历与珐琅徽章" kicker="效果预览">
      <p className="mt-3 max-w-2xl rounded-xl border border-line bg-mist/70 px-4 py-2.5 text-sm leading-relaxed text-ink">
        当前为徽章陈列效果预览（含模拟打卡体验），后续将直接同步你的本机真实记录。
      </p>
      <BadgeShowcase />
    </PlaceFrame>
  );
}
