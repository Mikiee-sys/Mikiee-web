import type { Metadata } from "next";
import { AdminReviewBoard } from "@/modules/community";
import { PlaceFrame } from "@/shared/components/place-frame";

export const metadata: Metadata = {
  title: "内测审核台 · 社区管理",
};

export default function AdminReviewPage() {
  return (
    <PlaceFrame title="社区内测审核台" kicker="密钥保护" backHref="/community" activeNav="community">
      <AdminReviewBoard />
    </PlaceFrame>
  );
}
