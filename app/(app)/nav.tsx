"use client";
import { useState } from "react";
import { motion, useScroll, useMotionValueEvent } from "framer-motion";
import { NavBar } from "@/components/ui/tubelight-navbar";
import { FaTasks, FaChartBar } from "react-icons/fa";
import { GrProjects } from "react-icons/gr";
import { IoSettingsOutline } from "react-icons/io5";

const items = [
  { name: "Tasks", url: "/tasks", icon: FaTasks },
  { name: "Categories", url: "/categories", icon: GrProjects },
  { name: "Progress", url: "/progress", icon: FaChartBar },
  { name: "Settings", url: "/settings", icon: IoSettingsOutline },
];

export default function Nav() {
  const { scrollY } = useScroll();
  const [offset, setOffset] = useState(0);

  useMotionValueEvent(scrollY, "change", (current) => {
    const previous = scrollY.getPrevious() ?? 0;
    const hide = current > previous && current > 150;
    setOffset(hide ? (matchMedia("(min-width: 640px)").matches ? -100 : 100) : 0);
  });

  return (
    <motion.div
      animate={{ y: offset }}
      transition={{ type: "spring", stiffness: 250, damping: 15 }}
      className="fixed inset-x-0 bottom-0 z-50 sm:top-0 sm:bottom-auto"
    >
      <NavBar items={items} />
    </motion.div>
  );
}