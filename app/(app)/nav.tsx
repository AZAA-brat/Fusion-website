"use client";
import { useState } from "react";
import { motion, useScroll, useMotionValueEvent } from "framer-motion";
import { ChartColumn, ListTodo, Settings, Tags } from "lucide-react";
import { NavBar } from "@/components/ui/tubelight-navbar";

const items = [
  { name: "Tasks", url: "/tasks", icon: ListTodo },
  { name: "Categories", url: "/categories", icon: Tags },
  { name: "Progress", url: "/progress", icon: ChartColumn },
  { name: "Settings", url: "/settings", icon: Settings },
];

export default function Nav() {
  const { scrollY } = useScroll();
  const [ offset, setOffset ]= useState(0);

  useMotionValueEvent(scrollY, "change", (current) => {
    const previous = scrollY.getPrevious() ?? 0;
    const hide = current > previous && current > 150;
    // Pill sits at the top on sm+ (hide upward) and at the bottom on phones (hide downward).
    setOffset(hide ? (matchMedia("(min-width: 640px)").matches ? -100 : 100) : 0);
});

  return (
    // The transform makes this the pill's containing block, so it must sit where the pill does: bottom on phones, top on sm+.
    <motion.div
      animate={{y: offset}}
      transition={{ type: "spring", stiffness: 250, damping: 15}}
      className="fixed inset-x-0 bottom-0 z-50 sm:top-0 sm:bottom-auto"
      >
      <NavBar items={items} />
    </motion.div>
  );
}