import type { Metadata } from "next";
import { DailyLogView } from "@/modules/skin";

export const metadata: Metadata = {
  title: "今日皮肤记录",
};

export default function DailyLogPage() {
  return <DailyLogView />;
}
