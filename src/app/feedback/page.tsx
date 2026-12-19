import type { Metadata } from "next";
import { Suspense } from "react";
import { FeedbackForm } from "@/modules/feedback";

export const metadata: Metadata = {
  title: "体验反馈 · 告诉我们哪里可以更好",
};

interface FeedbackPageProps {
  searchParams: Promise<{ from?: string | string[] }>;
}

async function FeedbackFormWithParams({ searchParams }: FeedbackPageProps) {
  const params = await searchParams;
  const rawFrom = Array.isArray(params.from) ? params.from[0] : params.from;
  const initialPagePath =
    typeof rawFrom === "string" && rawFrom.startsWith("/")
      ? rawFrom
      : "/feedback";

  return <FeedbackForm initialPagePath={initialPagePath} />;
}

export default function FeedbackPage({ searchParams }: FeedbackPageProps) {
  return (
    <Suspense fallback={<FeedbackForm initialPagePath="/feedback" />}>
      <FeedbackFormWithParams searchParams={searchParams} />
    </Suspense>
  );
}
