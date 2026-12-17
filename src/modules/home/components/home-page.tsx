import Link from "next/link";
import { OpenPreviewButton } from "@/modules/skin";
import {
  mission,
  philosophy,
  slogan,
  valueEnglish,
  valueTexts,
} from "@/shared/content/original";
import { places } from "@/shared/content/places";
import { labels, quietLinkClass, stages } from "@/shared/content/ui";
import { ValueCard } from "./value-card";

export function HomePage() {
  const comma = slogan.indexOf("，");
  const sloganLines =
    comma === -1
      ? [slogan]
      : [slogan.slice(0, comma + 1), slogan.slice(comma + 1)];

  return (
    <>
      <a className="skip-link" href="#main">
        {labels.skip}
      </a>
      <header
        id="top"
        className="sticky top-0 z-30 border-b border-line/80 bg-canvas/85 backdrop-blur-md"
      >
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-3 gap-y-1 px-5 py-3 sm:px-8">
          <a
            href="#top"
            aria-label={labels.top}
            className="order-1 inline-flex min-h-11 items-center gap-2 rounded-lg pr-2 font-serif text-lg font-bold text-ink transition-opacity hover:opacity-80"
          >
            <span aria-hidden="true" className="flex items-center gap-1">
              <span className="size-2.5 rounded-full bg-primary" />
              <span className="size-2.5 rounded-full bg-accent" />
            </span>
            <span>Mikee</span>
          </a>
          <nav
            aria-label={labels.nav}
            className="order-3 flex w-full items-center sm:order-2 sm:w-auto sm:flex-1"
          >
            <a
              href="#values"
              className="inline-flex min-h-11 items-center rounded-full px-3 font-bold"
            >
              {labels.values}
            </a>
            <a
              href="#philosophy"
              className="inline-flex min-h-11 items-center rounded-full px-3 font-bold"
            >
              {labels.philosophy}
            </a>
            {places.map((place) => (
              <Link
                key={place.href}
                href={place.href}
                className="inline-flex min-h-11 items-center rounded-full px-3 font-bold"
              >
                {place.title}
              </Link>
            ))}
            <Link
              href="/checkin"
              className="inline-flex min-h-11 items-center rounded-full px-3 font-bold"
            >
              日常生活
            </Link>
          </nav>
          <OpenPreviewButton className="order-2 shrink-0 sm:order-3">
            {labels.start}
          </OpenPreviewButton>
        </div>
      </header>
      <main id="main" tabIndex={-1}>
        <section
          className="flex min-h-[calc(100svh-4.5rem)] flex-col items-center justify-center px-5 py-14 text-center sm:px-8"
          aria-labelledby="hero-heading"
        >
          <p className="max-w-3xl text-lg leading-9">{mission}</p>
          <h1
            id="hero-heading"
            className="mt-8 max-w-[12em] text-[clamp(1.7rem,4.2vw,3.5rem)] leading-[1.28]"
          >
            {sloganLines.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </h1>
          <div aria-hidden="true" className="mt-7 h-1 w-12 bg-yellow" />
          <div className="mt-8 flex w-full max-w-md flex-col items-center justify-center gap-3 sm:max-w-none sm:flex-row">
            <OpenPreviewButton className="w-full sm:w-auto">
              {labels.start}
            </OpenPreviewButton>
            <a
              href="#philosophy"
              className={`${quietLinkClass} w-full sm:w-auto`}
            >
              {labels.philosophy}
            </a>
          </div>
        </section>

        <section
          id="values"
          aria-labelledby="values-heading"
          className="px-5 py-16 sm:px-8 sm:py-24"
        >
          <div className="mx-auto max-w-6xl">
            <h2
              id="values-heading"
              className="text-[clamp(1.75rem,2.5vw,2.5rem)] leading-snug"
            >
              {labels.values}
            </h2>
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-6 lg:gap-6">
              {valueTexts.map((text, index) => (
                <div
                  key={text}
                  className={
                    index === 3
                      ? "sm:col-span-1 lg:col-span-2 lg:col-start-2"
                      : index === 4
                        ? "sm:col-span-2 lg:col-span-2"
                        : "lg:col-span-2"
                  }
                >
                  <ValueCard text={text} english={valueEnglish[index]} />
                </div>
              ))}
            </div>
          </div>
        </section>

        <section
          id="philosophy"
          aria-labelledby="philosophy-heading"
          className="bg-sand px-5 py-16 sm:px-8 sm:py-24"
        >
          <div className="mx-auto max-w-3xl">
            <h2
              id="philosophy-heading"
              className="text-[clamp(1.75rem,2.5vw,2.5rem)] leading-snug"
            >
              {labels.philosophy}
            </h2>
            <div className="mt-8 space-y-7 rounded-xl border border-line border-l-4 border-l-accent bg-surface p-7 shadow-[0_4px_20px_-2px_rgba(26,34,48,0.03)] sm:p-12">
              {philosophy.map((paragraph) => (
                <p key={paragraph} className="text-lg leading-9">
                  {paragraph}
                </p>
              ))}
            </div>
          </div>
        </section>

        <section
          id="next"
          aria-labelledby="next-heading"
          className="px-5 py-16 sm:px-8 sm:py-24"
        >
          <div className="mx-auto max-w-6xl">
            <h2
              id="next-heading"
              className="text-[clamp(1.75rem,2.5vw,2.5rem)] leading-snug"
            >
              {labels.next}
            </h2>
            <ol className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {stages.map((stage, index) => (
                <li
                  key={stage}
                  className="rounded-xl border border-line bg-surface p-6 shadow-[0_4px_20px_-2px_rgba(26,34,48,0.03)] transition-shadow duration-200 hover:shadow-[0_8px_28px_-4px_rgba(26,34,48,0.06)]"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span
                      aria-hidden="true"
                      className="grid size-11 place-items-center rounded-full bg-mist text-lg font-bold text-primary"
                    >
                      {index + 1}
                    </span>
                    <span className="rounded-full bg-chip px-3 py-1 text-base font-bold">
                      {labels.building}
                    </span>
                  </div>
                  <p className="mt-4 text-lg font-bold leading-snug">{stage}</p>
                </li>
              ))}
            </ol>
            <div className="mt-8 flex flex-wrap gap-3">
              <OpenPreviewButton>{labels.start}</OpenPreviewButton>
              <Link href="/community" className={quietLinkClass}>
                进入无焦虑互助社区
              </Link>
            </div>
          </div>
        </section>
      </main>
      <footer className="border-t border-line px-5 py-8 pb-[max(2rem,env(safe-area-inset-bottom))] sm:px-8">
        <div className="mx-auto flex max-w-6xl justify-start">
          <a href="#top" className="inline-flex min-h-11 items-center font-bold">
            {labels.top}
          </a>
        </div>
      </footer>
    </>
  );
}
