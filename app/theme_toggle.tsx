"use client";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { MdDarkMode, MdLightMode } from "react-icons/md";
import { useHideOnScroll } from "../lib/use-or-hide-on-scroll";
import { motion } from "framer-motion";

export default function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const hidden = useHideOnScroll();

  useEffect(() => setMounted(true), []);
  if (!mounted) return <div className="h-9 w-9" />;
  const isDark = resolvedTheme === "dark";

  return (
    <motion.div
      animate={{ y: hidden ? -100 : 0 }}
      transition={{type: "spring", stiffness: 250, damping: 15,}}
      className="fixed right-4 top-4 z-50"
    >
      <button
        onClick={() => setTheme(isDark ? "light" : "dark")}
        aria-label="Toggle theme"
        className="flex h-9 w-9 items-center justify-center rounded-md border border-line bg-surface text-foreground"
      >
        {isDark ? <MdLightMode size={20} /> : <MdDarkMode size={20} />}
      </button>
    </motion.div>
  );
}
