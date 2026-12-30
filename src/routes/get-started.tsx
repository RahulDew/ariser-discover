import React, { useEffect, useRef, useState } from "react";
import { createRoute, useRouter } from "@tanstack/react-router";
import { Route as rootRoute } from "./__root";
import { THEMES, useAppStore } from "../store/useAppStore";
import { gsap, useGSAP, prefersReducedMotion } from "../lib/motion";
import WelcomeStep from "../components/onboarding/WelcomeStep";
import DemoStep from "../components/onboarding/DemoStep";
import ThemeStep from "../components/onboarding/ThemeStep";
import { ScatteredSvgBackdrop } from "../components/onboarding/ScatteredSvgBackdrop";
import { AriserHorizonMarkSvg } from "../components/onboarding/svg/OnboardingSvgs";

export const getStartedRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/get-started",
  component: GetStartedComponent,
});

const TOTAL_STEPS = 3;

export function GetStartedComponent() {
  const router = useRouter();
  const themeId = useAppStore((s) => s.themeId);
  const mode = useAppStore((s) => s.mode);
  const completeOnboarding = useAppStore((s) => s.completeOnboarding);
  const [step, setStep] = useState(0);
  const stepPanelRef = useRef<HTMLDivElement>(null);
  const progressFillRef = useRef<HTMLDivElement>(null);

  const activeTheme = THEMES[themeId] || THEMES.apricot;
  const accentGlow = mode === "dark" ? activeTheme.dark.accentHover : activeTheme.light.accentHover;
  const progressPercent = `${((step + 1) / TOTAL_STEPS) * 100}%`;

  useEffect(() => {
    document.title = "Get Started - Ariser Discover";
  }, []);

  useGSAP(
    () => {
      if (prefersReducedMotion()) {
        if (progressFillRef.current) progressFillRef.current.style.width = progressPercent;
        return;
      }
      gsap.to(progressFillRef.current, {
        width: progressPercent,
        duration: 0.58,
        ease: "power3.out",
      });
      gsap.fromTo(
        stepPanelRef.current,
        { opacity: 0, y: 12 },
        { opacity: 1, y: 0, duration: 0.48, ease: "power3.out", clearProps: "transform,opacity" },
      );
    },
    { dependencies: [step], scope: stepPanelRef },
  );

  const finishAndGoHome = () => {
    completeOnboarding();
    router.navigate({ to: "/", replace: true });
  };

  return (
    <div className="min-h-screen min-h-[100dvh] flex flex-col justify-between relative bg-theme-bg overflow-x-hidden">
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div
          style={{ backgroundColor: accentGlow, opacity: 0.14 }}
          className="absolute -top-24 -left-24 w-[42vw] h-[42vw] rounded-full blur-[95px]"
        />
        <div
          style={{ backgroundColor: accentGlow, opacity: 0.1 }}
          className="absolute -bottom-24 -right-24 w-[38vw] h-[38vw] rounded-full blur-[90px]"
        />
      </div>

      <ScatteredSvgBackdrop activeStep={step} />

      <header className="sticky top-0 z-40 border-b border-theme-border/30 bg-theme-bg/85 backdrop-blur-md px-4 sm:px-8 py-3.5">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 font-serif-lumen text-lg sm:text-xl font-bold italic tracking-tight text-theme-text select-none shrink-0">
            <AriserHorizonMarkSvg className="w-6 h-6 text-theme-text" />
            <span>
              Ariser Discov<span className="text-theme-accent">e</span>r
            </span>
          </div>

          <div
            role="progressbar"
            aria-label="Onboarding progress"
            aria-valuemin={1}
            aria-valuemax={TOTAL_STEPS}
            aria-valuenow={step + 1}
            className="flex-1 max-w-[160px] sm:max-w-[240px] flex items-center gap-2"
          >
            <div className="w-full h-1.5 rounded-full bg-theme-border/40 relative overflow-hidden">
              <div
                ref={progressFillRef}
                style={{ width: progressPercent }}
                className="h-full rounded-full bg-theme-accent shadow-[0_0_12px_rgba(var(--rgb-accent),0.6)]"
              />
            </div>
            <div className="flex items-center gap-1 shrink-0" aria-hidden="true">
              {[0, 1, 2].map((idx) => (
                <span
                  key={idx}
                  className={`h-1.5 rounded-full transition-[width,background-color] duration-300 ${
                    idx <= step ? "w-2 bg-theme-accent" : "w-1.5 bg-theme-border/60"
                  }`}
                />
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={finishAndGoHome}
            className="text-xs font-bold text-theme-muted hover:text-theme-text px-3 py-1.5 rounded-full hover:bg-theme-card/60 transition cursor-pointer shrink-0"
          >
            Skip tour
          </button>
        </div>
      </header>

      <main className="relative z-10 pointer-events-none flex-grow flex items-center justify-center px-4 sm:px-8 py-6 sm:py-10">
        <div className="w-full max-w-2xl pointer-events-auto">
          <div ref={stepPanelRef}>
            {step === 0 && <WelcomeStep onNext={() => setStep(1)} />}
            {step === 1 && <DemoStep onBack={() => setStep(0)} onNext={() => setStep(2)} />}
            {step === 2 && <ThemeStep onBack={() => setStep(1)} onFinish={finishAndGoHome} />}
          </div>
        </div>
      </main>

      <footer className="relative z-10 py-4 px-4 text-center text-[11px] text-theme-muted/80 select-none">
        Your preferences stay saved locally in your browser &bull; Ariser Discover
      </footer>
    </div>
  );
}
