"use client";

import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { useState } from "react";

type Item = { value: string; label: string };

const chip = "flex items-center gap-1 rounded-full border border-line px-4 py-2 text-sm transition-colors duration-300 hover:bg-foreground hover:text-background";

// Click (not hover) so it works on phones; chips wrap because the item count is unbounded.
export function StackingNavbar({ label, items, value, onChange }: { label: string; items: Item[]; value: string; onChange: (value: string) => void }) {
  const [expanded, setExpanded] = useState(false);
  const current = items.find((i) => i.value === value)?.label ?? items[0]?.label;

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" aria-expanded={expanded} onClick={() => setExpanded((e) => !e)} className={`${chip} bg-background`}>
          <span className="sr-only">{label}: </span>
          {current}
          <span aria-hidden="true">{expanded ? "−" : "+"}</span>
        </button>
        <AnimatePresence>
          {expanded &&
            // The current choice is already the button's label, so its chip would be a duplicate.
            items
              .filter((item) => item.value !== value)
              .map((item, i) => (
                <motion.button
                  key={item.value}
                  type="button"
                  initial={{ x: -24, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  exit={{ x: -12, opacity: 0, transition: { duration: 0.15 } }}
                  transition={{ type: "spring", duration: 0.5, delay: 0.04 * Math.min(i, 10) }}
                  onClick={() => {
                    onChange(item.value);
                    setExpanded(false);
                  }}
                  className={`${chip} bg-background`}
                >
                  {item.label}
                </motion.button>
              ))}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
