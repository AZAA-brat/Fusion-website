"use client";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { MdDarkMode, MdLightMode } from "react-icons/md";

export default function ThemeToggle() {
    const { resolvedTheme, setTheme } = useTheme();
    const [mounted, setMounted] = useState(false);

    useEffect(() => setMounted(true), []);
    if (!mounted) return <div className="h-9 w-9"/>;
    const isDark = resolvedTheme === "dark";
    return (
        <button
            onClick={() => setTheme(isDark ? "light": "dark")}
            aria-label="Toggle theme"
            className="flex h-9 w-9 items-center justify-center rounded-md border border-line bg-surface text-foreground"
            >
            {isDark ? <MdLightMode size={20}/> : <MdDarkMode size={20}/>}
        </button>
    );
}
