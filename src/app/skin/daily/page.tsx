import type { Metadata } from "next";
import { DailySkinWorkbench } from "@/modules/skin";

export const metadata: Metadata = {
  title: "今日皮肤记录",
};

export default function DailySkinPage() {
  return <DailySkinWorkbench />;
}
