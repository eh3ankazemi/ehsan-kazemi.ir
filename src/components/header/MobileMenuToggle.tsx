"use client"

import { motion } from "framer-motion"

import { cn } from "@/lib/utils"

const BAR_SPRING = { type: "spring", stiffness: 260, damping: 20 } as const

/**
 * Hamburger button that morphs into a close icon.
 */
export default function MobileMenuToggle({
  isOpen,
  onToggleAction,
}: {
  isOpen: boolean
  onToggleAction: () => void
}) {
  return (
    <button
      type="button"
      // Keeps the menu's "click outside" listener from closing and instantly re-opening the menu
      onMouseDown={event => event.stopPropagation()}
      onClick={onToggleAction}
      aria-label={isOpen ? "Close menu" : "Open menu"}
      aria-controls="mobile-navigation"
      aria-expanded={isOpen}
      className={cn(
        "flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl md:hidden",
        "border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900",
        "transition-colors duration-200 hover:bg-gray-100 dark:hover:bg-gray-800",
        "active:scale-95",
        "focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500",
        "focus-visible:ring-offset-2 dark:focus-visible:ring-offset-black"
      )}
    >
      <span className="pointer-events-none relative flex h-6 w-6 items-center justify-center">
        <motion.span
          animate={{ rotate: isOpen ? 45 : 0, y: isOpen ? 0 : -6 }}
          transition={BAR_SPRING}
          className="absolute h-0.5 w-5 rounded-full bg-gray-700 dark:bg-gray-200"
        />
        <motion.span
          animate={{ opacity: isOpen ? 0 : 1, scaleX: isOpen ? 0.3 : 1 }}
          transition={{ duration: 0.15 }}
          className="absolute h-0.5 w-5 rounded-full bg-gray-700 dark:bg-gray-200"
        />
        <motion.span
          animate={{ rotate: isOpen ? -45 : 0, y: isOpen ? 0 : 6 }}
          transition={BAR_SPRING}
          className="absolute h-0.5 w-5 rounded-full bg-gray-700 dark:bg-gray-200"
        />
      </span>
    </button>
  )
}
