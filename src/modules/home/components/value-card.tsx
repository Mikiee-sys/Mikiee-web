import { splitValue, valueEnglish } from "@/shared/content/original";

function BilingualTitle({ title, english }: { title: string; english: string }) {
  const at = title.indexOf(english);
  if (at === -1) return title;
  return (
    <>
      {title.slice(0, at)}
      <span lang="en">{english}</span>
      {title.slice(at + english.length)}
    </>
  );
}

export function ValueCard({
  text,
  english,
}: {
  text: string;
  english: (typeof valueEnglish)[number];
}) {
  const { title, lead, rest } = splitValue(text);

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-xl border border-line bg-surface shadow-[0_4px_20px_-2px_rgba(26,34,48,0.03)] transition-shadow duration-200 hover:shadow-[0_8px_28px_-4px_rgba(26,34,48,0.06)]">
      <div aria-hidden="true" className="h-1 bg-primary/80" />
      <div className="flex flex-1 flex-col p-6 sm:p-7">
        <h3 className="text-2xl leading-snug">
          <BilingualTitle title={title} english={english} />
        </h3>
        <p className="mt-3 leading-relaxed">{lead}</p>
        {rest ? (
          <p className="mt-4 leading-relaxed whitespace-pre-line">{rest}</p>
        ) : null}
      </div>
    </article>
  );
}
