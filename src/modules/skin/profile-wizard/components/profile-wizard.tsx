"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useEffect,
  useId,
  useRef,
  type Dispatch,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
  type SetStateAction,
} from "react";
import {
  countAnsweredQuestions,
  extractProfileHighlights,
  toggleAnswer,
  totalQuestionCount,
  wizardCopy,
  wizardSteps,
  type QuestionDef,
  type WizardAnswers,
} from "../lib/profile-wizard";
import { places } from "@/shared/content/places";
import {
  ghostButtonClass,
  primaryButtonClass,
  quietLinkClass,
  trackOpticalGlare,
} from "@/shared/content/ui";

export type WizardPhase = "intro" | "steps" | "done";

const optionClass =
  "inline-flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-black/[0.08] bg-surface px-4 py-2 text-left text-[0.9375rem] font-medium leading-snug text-ink shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-all duration-200 ease-[cubic-bezier(0.32,0.72,0,1)] hover:bg-black/[0.03] active:scale-[0.97]";
const optionSelectedClass =
  "inline-flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-primary/25 bg-mist px-4 py-2 text-left text-[0.9375rem] font-medium leading-snug text-primary ring-1 ring-primary/15 shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-all duration-200 ease-[cubic-bezier(0.32,0.72,0,1)] active:scale-[0.97]";

function keepFocusInside(event: KeyboardEvent<HTMLDialogElement>) {
  if (event.key !== "Tab") return;
  const dialog = event.currentTarget;
  const items = [
    ...dialog.querySelectorAll<HTMLElement>(
      "button, a[href], input, select, textarea",
    ),
  ].filter((item) => !item.hasAttribute("disabled") && item.tabIndex !== -1);
  if (items.length === 0) return;
  const first = items[0];
  const last = items[items.length - 1];
  const active = document.activeElement;
  const inside = active instanceof HTMLElement && dialog.contains(active);
  if (event.shiftKey && (!inside || active === first)) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && (!inside || active === last)) {
    event.preventDefault();
    first.focus();
  }
}

function QuestionBlock({
  question,
  answer,
  onToggle,
  onText,
}: {
  question: QuestionDef;
  answer: WizardAnswers[string];
  onToggle: (optionId: string) => void;
  onText: (value: string) => void;
}) {
  return (
    <fieldset className="min-w-0 border-0 p-0">
      <legend className="text-base font-bold leading-snug text-purple">
        {question.prompt}
      </legend>
      {question.hint ? (
        <p className="mt-1 text-base leading-relaxed text-ink/80">{question.hint}</p>
      ) : null}
      <div className="mt-3 flex flex-wrap gap-2">
        {question.options.map((option) => {
          const selected = answer.selected.includes(option.id);
          return (
            <button
              key={option.id}
              type="button"
              aria-pressed={selected}
              className={selected ? optionSelectedClass : optionClass}
              onClick={() => onToggle(option.id)}
            >
              {selected ? (
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="size-4 shrink-0"
                >
                  <circle cx="12" cy="12" r="9" />
                  <path d="m9 12 2 2 4-4" />
                </svg>
              ) : null}
              <span>{option.label}</span>
            </button>
          );
        })}
      </div>
      {question.options.some(
        (option) => option.opensText && answer.selected.includes(option.id),
      ) ? (
        <label className="mt-3 block">
          <span className="sr-only">{wizardCopy.otherPlaceholder}</span>
          <textarea
            value={answer.text ?? ""}
            onChange={(event) => onText(event.target.value)}
            rows={3}
            placeholder={wizardCopy.otherPlaceholder}
            className="mt-1 w-full rounded-xl border border-black/[0.08] bg-black/[0.02] px-3.5 py-2.5 text-[0.9375rem] leading-relaxed text-ink transition-colors duration-200 focus:border-primary/40 focus:bg-surface"
          />
        </label>
      ) : null}
    </fieldset>
  );
}

export function ProfileWizardDialog({
  dialogRef,
  isOpen,
  onClose,
  onComplete,
  phase,
  setPhase,
  stepIndex,
  setStepIndex,
  answers,
  setAnswers,
}: {
  dialogRef: RefObject<HTMLDialogElement | null>;
  isOpen: boolean;
  onClose: () => void;
  onComplete: () => void;
  phase: WizardPhase;
  setPhase: Dispatch<SetStateAction<WizardPhase>>;
  stepIndex: number;
  setStepIndex: Dispatch<SetStateAction<number>>;
  answers: WizardAnswers;
  setAnswers: Dispatch<SetStateAction<WizardAnswers>>;
}) {
  const titleId = useId();
  const leadId = useId();
  const router = useRouter();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const startRef = useRef<HTMLButtonElement>(null);
  const recordLinkRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen, dialogRef]);

  useEffect(() => {
    if (!isOpen || !dialogRef.current?.open) return;
    if (phase === "done") {
      recordLinkRef.current?.focus();
      return;
    }
    if (phase === "intro") {
      startRef.current?.focus();
      return;
    }
    headingRef.current?.focus();
  }, [isOpen, phase, stepIndex, dialogRef]);

  const step = wizardSteps[stepIndex];
  const totalSteps = wizardSteps.length;

  const closeDialog = () => {
    dialogRef.current?.close();
    onClose();
  };

  let body: ReactNode = null;
  if (!isOpen) {
    body = null;
  } else if (phase === "intro") {
    body = (
      <>
        <h2
          id={titleId}
          ref={headingRef}
          tabIndex={-1}
          className="font-sans text-[clamp(1.375rem,3vw,1.75rem)] font-semibold leading-snug tracking-[-0.02em] outline-none"
        >
          {wizardCopy.title}
        </h2>
        <p id={leadId} className="mt-3 leading-relaxed">
          {wizardCopy.introLead}
        </p>
        <p className="mt-3 leading-relaxed">{wizardCopy.introNote}</p>
        <ol className="mt-5 grid gap-2">
          {wizardSteps.map((item, index) => (
            <li
              key={item.id}
              className="flex items-center gap-3 rounded-2xl bg-black/[0.03] px-3.5 py-3"
            >
              <span
                aria-hidden="true"
                className="grid size-8 shrink-0 place-items-center rounded-full bg-surface text-sm font-medium tabular-nums text-primary shadow-[0_1px_2px_rgba(0,0,0,0.06)] ring-1 ring-black/[0.04]"
              >
                {index + 1}
              </span>
              <span className="min-w-0 flex-1 text-[0.9375rem] font-medium leading-snug text-ink">
                {item.title}
              </span>
            </li>
          ))}
        </ol>
        <div className="mt-6 flex flex-col gap-3 border-t border-black/[0.06] pt-5 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="button"
            className={ghostButtonClass}
            onClick={closeDialog}
          >
            {wizardCopy.close}
          </button>
          <button
            ref={startRef}
            type="button"
            className={primaryButtonClass}
            onClick={() => {
              setPhase("steps");
              setStepIndex(0);
            }}
          >
            {wizardCopy.start}
          </button>
        </div>
      </>
    );
  } else if (phase === "done") {
    const highlights = extractProfileHighlights(answers);
    const answeredCount = countAnsweredQuestions(answers);
    const totalCount = totalQuestionCount();
    body = (
      <>
        <h2
          id={titleId}
          ref={headingRef}
          tabIndex={-1}
          className="font-sans text-[clamp(1.375rem,3vw,1.75rem)] font-semibold leading-snug tracking-[-0.02em] outline-none"
        >
          {wizardCopy.doneTitle}
        </h2>
        <p id={leadId} className="mt-3 leading-relaxed">
          {wizardCopy.doneBody}
        </p>
        <section
          aria-label="我的皮肤画像小结"
          className="mt-5 rounded-lg border border-line bg-cream p-4"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="text-lg font-bold leading-snug">我的皮肤画像小结</h3>
            <span className="text-sm text-ink/80">
              本次已自述 {answeredCount} / {totalCount} 项（纯自述，非诊断）
            </span>
          </div>
          {highlights.length > 0 ? (
            <dl className="mt-3 grid gap-2 text-base leading-relaxed">
              {highlights.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5"
                >
                  <dt className="font-bold text-purple">{item.label}：</dt>
                  <dd className="m-0 text-ink">{item.value}</dd>
                </div>
              ))}
            </dl>
          ) : (
            <p className="mt-2 text-base leading-relaxed text-ink">
              本次先跳过了具体选项也没关系，随时可以在「皮肤管理」里慢慢补充。
            </p>
          )}
        </section>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <Link
            ref={recordLinkRef}
            href="/first-record"
            className={primaryButtonClass}
            onClick={(event) => {
              event.preventDefault();
              dialogRef.current?.close();
              router.push("/first-record");
            }}
          >
            建立我的首次记录
          </Link>
          {places.map((place) => (
            <Link
              key={place.href}
              href={place.href}
              className={quietLinkClass}
              onClick={(event) => {
                event.preventDefault();
                dialogRef.current?.close();
                router.push(place.href);
              }}
            >
              {place.title}
            </Link>
          ))}
          <button
            type="button"
            className={quietLinkClass}
            onClick={() => {
              setPhase("steps");
              setStepIndex(totalSteps - 1);
            }}
          >
            {wizardCopy.back}
          </button>
          <button type="button" className={quietLinkClass} onClick={closeDialog}>
            {wizardCopy.close}
          </button>
        </div>
      </>
    );
  } else if (step) {
    body = (
      <>
        <div className="flex items-center justify-between gap-3">
          <span className="inline-flex items-center rounded-full bg-mist px-3 py-1 text-xs font-medium tabular-nums text-primary">
            {wizardCopy.stepProgress(stepIndex + 1, totalSteps)}
          </span>
          <button
            type="button"
            aria-label={wizardCopy.close}
            onPointerMove={trackOpticalGlare}
            className="optical-glass-orb inline-flex size-9 cursor-pointer items-center justify-center text-ink-muted hover:text-ink"
            onClick={closeDialog}
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="size-4"
            >
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>
        <h2
          id={titleId}
          ref={headingRef}
          tabIndex={-1}
          className="mt-3 font-sans text-[clamp(1.375rem,3vw,1.75rem)] font-semibold leading-snug tracking-[-0.02em] outline-none"
        >
          {step.title}
        </h2>
        {step.lead ? (
          <p id={leadId} className="mt-3 leading-relaxed">
            {step.lead}
          </p>
        ) : (
          <span id={leadId} className="sr-only">
            {wizardCopy.stepProgress(stepIndex + 1, totalSteps)}
          </span>
        )}
        <div className="mt-5 grid gap-7">
          {step.questions.map((question) => (
            <QuestionBlock
              key={question.id}
              question={question}
              answer={answers[question.id] ?? { selected: [] }}
              onToggle={(optionId) =>
                setAnswers((prev) => toggleAnswer(prev, question, optionId))
              }
              onText={(value) =>
                setAnswers((prev) => ({
                  ...prev,
                  [question.id]: {
                    selected: prev[question.id]?.selected ?? [],
                    text: value,
                  },
                }))
              }
            />
          ))}
        </div>
        {step.closing ? (
          <p className="mt-6 leading-relaxed">{step.closing}</p>
        ) : null}
        <div className="mt-6 flex flex-col gap-3 border-t border-black/[0.06] pt-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <button
              type="button"
              className={`${ghostButtonClass} group`}
              onClick={() => {
                if (stepIndex === 0) {
                  setPhase("intro");
                  return;
                }
                setStepIndex((value) => value - 1);
              }}
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="size-4 transition-transform duration-200 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:-translate-x-0.5"
              >
                <path d="m15 18-6-6 6-6" />
              </svg>
              <span>{wizardCopy.back}</span>
            </button>
            <button type="button" className={ghostButtonClass} onClick={closeDialog}>
              {wizardCopy.close}
            </button>
          </div>
          <button
            type="button"
            className={primaryButtonClass}
            onClick={() => {
              if (stepIndex >= totalSteps - 1) {
                onComplete();
                setPhase("done");
                return;
              }
              setStepIndex((value) => value + 1);
            }}
          >
            {stepIndex >= totalSteps - 1 ? wizardCopy.finish : wizardCopy.next}
          </button>
        </div>
      </>
    );
  }

  return (
    <dialog
      ref={dialogRef}
      id="profile-preview"
      aria-labelledby={titleId}
      aria-describedby={leadId}
      onClick={(event) => {
        if (event.target === event.currentTarget) closeDialog();
      }}
      onClose={() => {
        onClose();
      }}
      onKeyDown={(event) => keepFocusInside(event)}
    >
      <div aria-hidden="true" className="h-1 w-full bg-black/[0.04]">
        <div
          className="h-full bg-primary transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)]"
          style={{
            width:
              phase === "intro"
                ? "12%"
                : phase === "done"
                  ? "100%"
                  : `${Math.round(((stepIndex + 1) / totalSteps) * 100)}%`,
          }}
        />
      </div>
      <div key={`${phase}-${stepIndex}`} className="apple-enter px-5 py-6 sm:px-7 sm:py-7">
        {body}
      </div>
    </dialog>
  );
}
