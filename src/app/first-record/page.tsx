import type { Metadata } from "next";
import { FirstRecord } from "@/modules/skin";

export const metadata: Metadata = {
  title: "建立我的首次记录",
};

export default function FirstRecordPage() {
  return <FirstRecord />;
}
