"use client";
import { useState } from "react";
import { useScroll, useMotionValueEvent } from "framer-motion";

export function useHideOnScroll(threshold = 150) {
  const { scrollY } = useScroll();
  const [hidden, setHidden] = useState(false);

  useMotionValueEvent(scrollY, "change", (current) => {
    const previous = scrollY.getPrevious() ?? 0;
    setHidden(current > previous && current > threshold);
  });

  return hidden;
}