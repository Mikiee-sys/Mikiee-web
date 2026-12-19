import type { Metadata } from "next";
import { HeroLabStage } from "@/modules/home";

export const metadata: Metadata = {
  title: "Mikee · Hero 3D 动画沙盒",
  description: "晨光亚麻白底板上的 3D 兰花瓣、融冰与水滴纯动画验收沙盒。",
};

export default function HeroLabPage() {
  return <HeroLabStage />;
}
