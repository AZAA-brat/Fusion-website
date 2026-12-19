"use client";

import { useEffect, useRef } from "react";
import { createField, splat, step } from "@/lib/fluid";

const CELL = 10; // px per character
const BRUSH = 27; // brush radius in px, so the wave size does not depend on CELL
const COLOR = "#8b5cf6"; // violet trail, fixed in both themes
const RAMP = " .:-+x*%#@";
const IDLE_MS = 1500; // after this long without pointer movement, a virtual pointer wanders

export default function AsciiFluid() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let field = createField(1, 1);
    // Canvas fonts can't resolve CSS var(), so read the Geist Mono family name once.
    const mono = getComputedStyle(document.body).getPropertyValue("--font-geist-mono").trim() || "monospace";

    const resize = () => {
      const dpr = devicePixelRatio || 1;
      canvas.width = innerWidth * dpr;
      canvas.height = innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      field = createField(Math.ceil(innerWidth / CELL), Math.ceil(innerHeight / CELL));
    };
    resize();
    addEventListener("resize", resize);

    let px = -1, py = -1, lastMove = -Infinity;
    const onMove = (e: PointerEvent) => {
      const x = e.clientX / CELL, y = e.clientY / CELL;
      if (px >= 0) splat(field, x, y, x - px, y - py, BRUSH / CELL);
      px = x; py = y; lastMove = performance.now();
    };
    addEventListener("pointermove", onMove);

    let raf = 0, wx = 0, wy = 0;
    const frame = (t: number) => {
      if (t - lastMove > IDLE_MS) {
        // Wandering pointer: a slow Lissajous path across the screen.
        const x = field.cols * (0.5 + 0.35 * Math.sin(t / 2300)), y = field.rows * (0.5 + 0.3 * Math.sin(t / 1700 + 1));
        if (wx) splat(field, x, y, (x - wx) * 2, (y - wy) * 2, (BRUSH / CELL) * 0.8);
        wx = x; wy = y; px = -1;
      }
      step(field);

      ctx.clearRect(0, 0, innerWidth, innerHeight);
      ctx.font = `${CELL * 0.8}px ${mono}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = COLOR;
      for (let j = 0; j < field.rows; j++) {
        for (let i = 0; i < field.cols; i++) {
          const v = field.d[j * field.cols + i];
          if (v < 0.06) continue;
          ctx.globalAlpha = Math.min(1, v) * 0.8;
          ctx.fillText(RAMP[Math.min(RAMP.length - 1, Math.floor(v * RAMP.length))], i * CELL + CELL / 2, j * CELL + CELL / 2);
        }
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("resize", resize);
      removeEventListener("pointermove", onMove);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 h-full w-full" />;
}
