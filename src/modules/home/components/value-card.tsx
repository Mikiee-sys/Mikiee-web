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
    <article className="flex h-full flex-col rounded-xl bg-paper p-8 shadow-card">
      <div className="mb-6 flex items-center justify-between">
        <span className="rounded-full bg-sand px-2.5 py-1 text-xs font-medium text-purple">
          <BilingualTitle title={title} english={english} />
        </span>
      </div>
      <h3 className="font-serif text-lg leading-snug font-bold">{lead}</h3>
      {rest ? (
        <p className="mt-3 text-sm leading-relaxed text-muted whitespace-pre-line">
          {rest}
        </p>
      ) : null}
    </article>
  );
}
