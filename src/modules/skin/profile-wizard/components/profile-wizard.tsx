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
  toggleAnswer,
  wizardCopy,
  wizardSteps,
  type QuestionDef,
  type WizardAnswers,
} from "../lib/profile-wizard";
import { places } from "@/shared/content/places";
import { primaryButtonClass, quietLinkClass } from "@/shared/content/ui";

export type WizardPhase = "intro" | "steps" | "done";

const optionClass =
  "inline-flex min-h-11 cursor-pointer items-center justify-center rounded-xl border border-line bg-paper px-3.5 py-2 text-left text-sm leading-snug text-ink transition-colors hover:border-primary/60 hover:bg-mist/40";
const optionSelectedClass =
  "inline-flex min-h-11 cursor-pointer items-center justify-center rounded-xl border border-primary bg-mist px-3.5 py-2 text-left text-sm font-bold leading-snug text-primary shadow-soft";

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
              {option.label}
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
            className="mt-1 w-full rounded-md border border-line bg-cream px-3 py-2 text-base leading-relaxed text-ink"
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
          className="text-[clamp(1.5rem,3vw,1.875rem)] font-bold leading-snug outline-none"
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
              className="flex items-center gap-3 rounded-2xl bg-chip px-3 py-3"
            >
              <span
                aria-hidden="true"
                className="grid size-10 shrink-0 place-items-center rounded-full bg-purple text-base font-bold text-cream"
              >
                {index + 1}
              </span>
              <span className="min-w-0 flex-1 font-semibold leading-snug">
                {item.title}
              </span>
            </li>
          ))}
        </ol>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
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
          <button
            type="button"
            className={quietLinkClass}
            onClick={closeDialog}
          >
            {wizardCopy.close}
          </button>
        </div>
      </>
    );
  } else if (phase === "done") {
    body = (
      <>
        <h2
          id={titleId}
          ref={headingRef}
          tabIndex={-1}
          className="text-[clamp(1.5rem,3vw,1.875rem)] font-bold leading-snug outline-none"
        >
          {wizardCopy.doneTitle}
        </h2>
        <p id={leadId} className="mt-3 leading-relaxed">
          {wizardCopy.doneBody}
        </p>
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
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="rounded-full bg-mist px-3 py-1 text-xs font-bold text-primary">
            {wizardCopy.stepProgress(stepIndex + 1, totalSteps)}
          </p>
          <span className="rounded-full bg-accent-soft px-3 py-1 text-xs font-medium text-accent">
            仅本次访问保留 · 不上传服务器
          </span>
        </div>
        <ol
          aria-label="问卷步骤进度"
          className="mt-4 flex flex-wrap items-center gap-1.5 border-b border-line pb-4"
        >
          {wizardSteps.map((item, idx) => {
            const active = idx === stepIndex;
            const completed = idx < stepIndex;
            return (
              <li
                key={item.id}
                className={
                  active
                    ? "inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-1 text-xs font-bold text-surface"
                    : completed
                      ? "inline-flex items-center gap-1.5 rounded-full bg-mist px-2.5 py-1 text-xs font-medium text-primary"
                      : "inline-flex items-center gap-1.5 rounded-full bg-canvas px-2.5 py-1 text-xs text-muted"
                }
              >
                <span>{idx + 1}.</span>
                <span>{item.title}</span>
              </li>
            );
          })}
        </ol>
        <h2
          id={titleId}
          ref={headingRef}
          tabIndex={-1}
          className="mt-4 font-serif text-[clamp(1.45rem,2.8vw,1.75rem)] font-bold leading-snug text-ink outline-none"
        >
          {step.title}
        </h2>
        {step.lead ? (
          <p id={leadId} className="mt-2 text-sm leading-relaxed text-muted">
            {step.lead}
          </p>
        ) : (
          <span id={leadId} className="sr-only">
            {wizardCopy.stepProgress(stepIndex + 1, totalSteps)}
          </span>
        )}
        <div className="mt-6 grid gap-6">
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
          <p className="mt-5 rounded-xl bg-mist/60 px-4 py-3 text-sm leading-relaxed text-ink">
            {step.closing}
          </p>
        ) : null}
        <div className="mt-6 flex flex-col gap-3 border-t border-line pt-5 sm:flex-row sm:flex-wrap">
          <button
            type="button"
            className={quietLinkClass}
            onClick={() => {
              if (stepIndex === 0) {
                setPhase("intro");
                return;
              }
              setStepIndex((value) => value - 1);
            }}
          >
            {wizardCopy.back}
          </button>
          <button
            type="button"
            className={primaryButtonClass}
            onClick={() => {
              if (stepIndex >= totalSteps - 1) {
                setPhase("done");
                return;
              }
              setStepIndex((value) => value + 1);
            }}
          >
            {stepIndex >= totalSteps - 1 ? wizardCopy.finish : wizardCopy.next}
          </button>
          <button type="button" className={quietLinkClass} onClick={closeDialog}>
            {wizardCopy.close}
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
      <div aria-hidden="true" className="h-1 bg-primary" />
      <div className="px-5 py-6 sm:px-7 sm:py-7">{body}</div>
    </dialog>
  );
}
