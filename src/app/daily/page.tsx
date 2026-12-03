import type { Metadata } from "next";
import { DailyOverview } from "@/modules/daily";

export const metadata: Metadata = {
  title: "日常生活",
};

export default function DailyPage() {
  return <DailyOverview />;
}
