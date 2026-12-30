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

const STEPS = [
  { id: 0, code: "01", label: "Overview" },
  { id: 1, code: "02", label: "Live Demo" },
  { id: 2, code: "03", label: "Theme" },
];

export function GetStartedComponent() {
  const router = useRouter();
  const { themeId, mode, completeOnboarding } = useAppStore();
  const [step, setStep] = useState(0);
  const stepPanelRef = useRef<HTMLDivElement>(null);

  const activeTheme = THEMES[themeId] || THEMES.apricot;
  const accentGlow = mode === "dark" ? activeTheme.dark.accentHover : activeTheme.light.accentHover;

  useEffect(() => {
    document.title = "Get Started - Ariser Discover";
  }, []);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.fromTo(
        stepPanelRef.current,
        { opacity: 0, y: 12 },
        { opacity: 1, y: 0, duration: 0.35, ease: "power2.out", clearProps: "transform" },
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
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 font-serif-lumen text-lg sm:text-xl font-bold italic tracking-tight text-theme-text select-none">
            <AriserHorizonMarkSvg className="w-6 h-6 text-theme-text" />
            <span>
              Ariser Discov<span className="text-theme-accent">e</span>r
            </span>
          </div>

          <nav aria-label="Onboarding steps" className="hidden sm:flex items-center gap-1.5 p-1 rounded-full bg-theme-card/60 border border-theme-border/30">
            {STEPS.map((item) => {
              const active = step === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setStep(item.id)}
                  aria-current={active ? "step" : undefined}
                  className={`px-3 py-1 rounded-full text-[11px] font-bold transition cursor-pointer ${
                    active
                      ? "bg-theme-accent text-white shadow-2xs"
                      : "text-theme-muted hover:text-theme-text"
                  }`}
                >
                  {item.code} {item.label}
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={finishAndGoHome}
            className="text-xs font-bold text-theme-muted hover:text-theme-text px-3 py-1.5 rounded-full hover:bg-theme-card/60 transition cursor-pointer"
          >
            Skip tour
          </button>
        </div>
      </header>

      <main className="relative z-10 flex-grow flex items-center justify-center px-4 sm:px-8 py-5 sm:py-10">
        <div className="w-full max-w-3xl">
          <div className="flex sm:hidden items-center justify-center gap-2 mb-4">
            {STEPS.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-label={`Go to step ${item.code} ${item.label}`}
                onClick={() => setStep(item.id)}
                className={`h-1.5 rounded-full transition-all cursor-pointer ${
                  step === item.id ? "w-7 bg-theme-accent" : "w-2.5 bg-theme-border"
                }`}
              />
            ))}
          </div>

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
