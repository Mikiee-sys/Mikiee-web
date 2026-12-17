"use client";

import { usePathname } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  countAnsweredQuestions,
  deriveProfileStatus,
  emptyAnswers,
  wizardSteps,
  type ProfileStatus,
  type WizardAnswers,
} from "../lib/profile-wizard";
import { primaryButtonClass, quietLinkClass } from "@/shared/content/ui";
import { ProfileWizardDialog, type WizardPhase } from "./profile-wizard";

type PreviewContextValue = {
  status: ProfileStatus;
  answers: WizardAnswers;
  answeredCount: number;
  openPreview: () => void;
  resumePreview: () => void;
  openEditProfile: (targetStepIndex?: number) => void;
  resetProfile: () => void;
};

const PreviewContext = createContext<PreviewContextValue | null>(null);

export function useSkinProfile() {
  const ctx = useContext(PreviewContext);
  if (!ctx) {
    throw new Error("useSkinProfile must render inside PreviewProvider");
  }
  return ctx;
}

export function useOpenPreview() {
  return useSkinProfile().openPreview;
}

export function useResumePreview() {
  return useSkinProfile().resumePreview;
}

export function OpenPreviewButton({
  className = "",
  variant = "primary",
  children,
}: {
  className?: string;
  variant?: "primary" | "quiet";
  children: ReactNode;
}) {
  const open = useOpenPreview();
  const baseClass = variant === "quiet" ? quietLinkClass : primaryButtonClass;
  return (
    <button
      type="button"
      className={`${baseClass} ${className}`}
      onClick={open}
    >
      {children}
    </button>
  );
}

export function PreviewProvider({ children }: { children: ReactNode }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [phase, setPhase] = useState<WizardPhase>("intro");
  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState<WizardAnswers>(() => emptyAnswers());
  const [hasCompleted, setHasCompleted] = useState(false);
  const pathname = usePathname();
  const previousPathRef = useRef<string | null>(pathname);

  useEffect(() => {
    previousPathRef.current = pathname;
  }, [pathname]);

  const answeredCount = useMemo(
    () => countAnsweredQuestions(answers),
    [answers],
  );
  const status = useMemo(
    () => deriveProfileStatus(answers, hasCompleted),
    [answers, hasCompleted],
  );

  const openPreview = useCallback(() => {
    setPhase("intro");
    setStepIndex(0);
    setAnswers(emptyAnswers());
    setHasCompleted(false);
    setIsOpen(true);
  }, []);

  const resumePreview = useCallback(() => {
    setIsOpen(true);
  }, []);

  const openEditProfile = useCallback((targetStepIndex = 0) => {
    const safeIndex = Math.max(
      0,
      Math.min(targetStepIndex, wizardSteps.length - 1),
    );
    setPhase("steps");
    setStepIndex(safeIndex);
    setIsOpen(true);
  }, []);

  const resetProfile = useCallback(() => {
    setAnswers(emptyAnswers());
    setHasCompleted(false);
    setPhase("intro");
    setStepIndex(0);
  }, []);

  const markCompleted = useCallback(() => {
    setHasCompleted(true);
  }, []);

  const closePreview = useCallback(() => {
    setIsOpen(false);
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      if (
        previousPathRef.current === "/first-record" &&
        window.location.pathname === "/"
      ) {
        setIsOpen(true);
      }
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const value = useMemo<PreviewContextValue>(
    () => ({
      status,
      answers,
      answeredCount,
      openPreview,
      resumePreview,
      openEditProfile,
      resetProfile,
    }),
    [
      status,
      answers,
      answeredCount,
      openPreview,
      resumePreview,
      openEditProfile,
      resetProfile,
    ],
  );

  return (
    <PreviewContext.Provider value={value}>
      {children}
      <ProfileWizardDialog
        dialogRef={dialogRef}
        isOpen={isOpen}
        onClose={closePreview}
        onComplete={markCompleted}
        phase={phase}
        setPhase={setPhase}
        stepIndex={stepIndex}
        setStepIndex={setStepIndex}
        answers={answers}
        setAnswers={setAnswers}
      />
    </PreviewContext.Provider>
  );
}
