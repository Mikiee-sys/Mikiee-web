import type { Metadata } from "next";
import { CommunityBoard } from "@/modules/community";

export const metadata: Metadata = {
  title: "社区分享 · 无焦虑互助空间",
};

export default function CommunityPage() {
  return <CommunityBoard />;
}
