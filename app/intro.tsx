"use client";
import { useEffect, useState } from "react";
import WeightSweepPreloader from "@/components/ui/weight-sweep-preloader";

export default function Intro() {
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (document.documentElement.classList.contains("intro-seen")) return setDone(true); // eslint-disable-line react-hooks/set-state-in-effect -- client-only check
    try {
      sessionStorage.setItem("intro-seen", "1");
    } catch {}
  }, []);
  useEffect(() => {
    if (done) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setDone(true);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [done]);
  if (done) return null;
  return (
    // wrapper owns positioning: unlayered .wsp-root { position: relative } beats Tailwind's layered .fixed
    <div className="intro fixed inset-0 z-[100]">
      <WeightSweepPreloader
        palette={{ paper: "var(--background)", ink: "var(--foreground)" }}
        fontFamily="var(--font-geist-sans), system-ui, sans-serif"
        monoFamily="var(--font-geist-mono), ui-monospace, monospace"
        label="Fusion"
        caption="Loading"
        message="Welcome to your workplace!"
        onComplete={() => setDone(true)}
      />
      <button
        type="button"
        onClick={() => setDone(true)}
        className="absolute bottom-4 right-4 z-10 px-4 py-3 font-mono text-[10px] uppercase tracking-[.2em] text-foreground opacity-55 hover:opacity-100 focus-visible:opacity-100"
      >
        Skip intro
      </button>
    </div>
  );
}
