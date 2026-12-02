import type { Metadata } from "next";
import { CommunityBoard } from "@/components/community-board";

export const metadata: Metadata = {
  title: "社区分享 · 无焦虑互助空间",
};

export default function CommunityPage() {
  return <CommunityBoard />;
}
