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
  if (done) return null;
  return (
    <WeightSweepPreloader
      className="intro fixed inset-0 z-[100]"
      palette={{ paper: "var(--background)", ink: "var(--foreground)" }}
      fontFamily="var(--font-geist-sans), system-ui, sans-serif"
      monoFamily="var(--font-geist-mono), ui-monospace, monospace"
      label="Fusion"
      caption="Loading"
      message="Welcome to your workplace!"
      onComplete={() => setDone(true)}
    />
  );
}
