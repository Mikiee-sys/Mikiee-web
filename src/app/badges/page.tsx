import type { Metadata } from "next";
import { BetaFeedbackButton } from "@/modules/feedback";
import { BadgeShowcase } from "@/modules/skin";
import { PlaceFrame } from "@/shared/components/place-frame";

export const metadata: Metadata = {
  title: "徽章陈列柜 · 金属珐琅与打卡日历",
};

export default function BadgesDemoPage() {
  return (
    <PlaceFrame
      title="打卡日历与珐琅徽章"
      kicker="真实足迹"
      backHref="/skin"
      activeNav="badges"
      rightAction={<BetaFeedbackButton />}
    >
      <BadgeShowcase />
    </PlaceFrame>
  );
}
