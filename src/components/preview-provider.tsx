"use client";

import { usePathname } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { emptyAnswers, type WizardAnswers } from "@/content/profile-wizard";
import { primaryButtonClass } from "@/content/ui";
import {
  ProfileWizardDialog,
  type WizardPhase,
} from "@/components/profile-wizard";

type PreviewContextValue = {
  openPreview: () => void;
  resumePreview: () => void;
};

const PreviewContext = createContext<PreviewContextValue | null>(null);

export function useOpenPreview() {
  const ctx = useContext(PreviewContext);
  if (!ctx) {
    throw new Error("OpenPreviewButton must render inside PreviewProvider");
  }
  return ctx.openPreview;
}

export function useResumePreview() {
  const ctx = useContext(PreviewContext);
  if (!ctx) {
    throw new Error("useResumePreview must render inside PreviewProvider");
  }
  return ctx.resumePreview;
}

export function OpenPreviewButton({
  className = "",
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  const open = useOpenPreview();
  return (
    <button
      type="button"
      className={`${primaryButtonClass} ${className}`}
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
  const pathname = usePathname();
  const previousPathRef = useRef<string | null>(pathname);

  useEffect(() => {
    previousPathRef.current = pathname;
  }, [pathname]);

  const openPreview = useCallback(() => {
    setPhase("intro");
    setStepIndex(0);
    setAnswers(emptyAnswers());
    setIsOpen(true);
  }, []);

  const resumePreview = useCallback(() => {
    setIsOpen(true);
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

  return (
    <PreviewContext.Provider value={{ openPreview, resumePreview }}>
      {children}
      <ProfileWizardDialog
        dialogRef={dialogRef}
        isOpen={isOpen}
        onClose={closePreview}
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
