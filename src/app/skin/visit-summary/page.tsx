import type { Metadata } from "next";
import { VisitSummaryView } from "@/modules/skin";

export const metadata: Metadata = {
  title: "看诊一页纸 · 个人观察摘要",
};

export default function VisitSummaryPage() {
  return <VisitSummaryView />;
}
