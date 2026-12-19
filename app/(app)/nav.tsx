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
  const [ hidden, setHidden ]= useState(false);

  useMotionValueEvent(scrollY, "change", (current) => {
    const previous = scrollY.getPrevious() ?? 0;
    setHidden(current > previous && current > 150);
});

  return (
    <motion.div
      animate={{y: hidden ? -100: 0}}
      transition={{ type: "spring", stiffness: 250, damping: 15}}
      className="fixed inset-x-0 top-0 z-50"
      >
      <NavBar items={items} />
    </motion.div>
  );
}