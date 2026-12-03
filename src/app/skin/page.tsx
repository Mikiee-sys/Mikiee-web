import type { Metadata } from "next";
import { SkinOverview } from "@/modules/skin";

export const metadata: Metadata = {
  title: "皮肤管理",
};

export default function SkinPage() {
  return <SkinOverview />;
}
