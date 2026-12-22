"use client"

import type { ReactNode } from "react"
import { motion, useReducedMotion } from "framer-motion"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { IconType } from "react-icons"

interface NavItem {
  name: string
  url: string
  icon: IconType
}

interface NavBarProps {
  items: NavItem[]
  className?: string
  children?: ReactNode
}

export const navItemClass =
  "relative cursor-pointer rounded-full px-6 py-2 text-sm font-semibold text-foreground/80 transition-colors hover:text-foreground"

export function NavBar({ items, className = "", children }: NavBarProps) {
  const pathname = usePathname()
  const reduceMotion = useReducedMotion()

  return (
    <nav className={`fixed bottom-0 left-1/2 z-50 mb-6 -translate-x-1/2 sm:top-0 sm:bottom-auto sm:mb-0 sm:pt-3 ${className}`}>
      <div className="flex items-center gap-1 rounded-full border border-line bg-background/5 px-1 py-1 shadow-lg backdrop-blur-lg sm:gap-3">
        {items.map((item) => {
          const Icon = item.icon
          const isActive = pathname === item.url || pathname.startsWith(item.url + "/")

          return (
            <Link
              key={item.name}
              href={item.url}
              aria-label={item.name}
              aria-current={isActive ? "page" : undefined}
              className={`${navItemClass} ${isActive ? "bg-line/60 text-foreground" : ""}`}
            >
              {/* initial={false}: pop only when switching to the tab, not on page load */}
              <motion.span
                className="flex items-center gap-2"
                initial={false}
                animate={{ scale: isActive && !reduceMotion ? [1, 1.18, 0.96, 1] : 1 }}
                transition={{ duration: 0.4, ease: "easeOut" }}
              >
                <Icon size={18} aria-hidden />
                <span className="hidden md:inline">{item.name}</span>
              </motion.span>
              {isActive && (
                <motion.div
                  layoutId="lamp"
                  className="absolute inset-0 -z-10 w-full rounded-full bg-foreground/5"
                  initial={false}
                  transition={{
                    type: "spring",
                    stiffness: 300,
                    damping: 30,
                  }}
                >
                  <div className="absolute -top-2 left-1/2 h-1 w-8 -translate-x-1/2 rounded-t-full bg-foreground">
                    <div className="absolute -top-2 -left-2 h-6 w-12 rounded-full bg-foreground/20 blur-md" />
                    <div className="absolute -top-1 h-6 w-8 rounded-full bg-foreground/20 blur-md" />
                    <div className="absolute top-0 left-2 h-4 w-4 rounded-full bg-foreground/20 blur-sm" />
                  </div>
                </motion.div>
              )}
            </Link>
          )
        })}
        {children}
      </div>
    </nav>
  )
}
