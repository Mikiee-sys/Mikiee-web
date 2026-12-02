import type { Metadata } from "next";
import Link from "next/link";
import { PlaceFrame } from "@/components/place-frame";
import { OpenPreviewButton } from "@/components/preview-provider";
import { primaryButtonClass, quietLinkClass } from "@/content/ui";

export const metadata: Metadata = {
  title: "皮肤管理",
};

export default function SkinPage() {
  return (
    <PlaceFrame title="皮肤管理" kicker="皮肤管理">
      <p className="mt-6 text-lg leading-9">
        当前为前端交互原型阶段。你可以先完成初次皮肤了解，或在本次访问中体验分区记录，所有内容均不会上传服务器。
      </p>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <OpenPreviewButton className={primaryButtonClass}>
          开始皮肤档案
        </OpenPreviewButton>
        <Link href="/first-record" className={quietLinkClass}>
          建立我的首次记录
        </Link>
        <Link href="/community" className={quietLinkClass}>
          逛逛互助社区
        </Link>
      </div>
    </PlaceFrame>
  );
}
