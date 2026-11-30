"use client"

import { AnimatePresence, motion } from "framer-motion"
import React from "react"
import { FaTimes, FaTrashAlt } from "react-icons/fa"

import { cn } from "@/lib/utils"

interface ActiveFilterChipsProps {
  filters: string[]
  onRemove: (filter: string) => void
  onClearAll?: () => void
  clearAllLabel?: string
  /** Builds the accessible label of a chip's remove button. */
  removeLabel?: (filter: string) => string
  className?: string
}

/**
 * Active filter chips with remove and "clear all" actions.
 * Chips animate in and out, and wrap onto new lines instead of scrolling sideways.
 */
export default function ActiveFilterChips({
  filters,
  onRemove,
  onClearAll,
  clearAllLabel = "Clear All",
  removeLabel = filter => `Remove filter ${filter}`,
  className = "",
}: ActiveFilterChipsProps) {
  if (!filters || filters.length === 0) return null

  return (
    <div className={cn("mb-6 flex flex-row flex-wrap items-center gap-2", className)}>
      <AnimatePresence mode="popLayout" initial={false}>
        {filters.map(filter => (
          <motion.span
            key={filter}
            layout
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.85 }}
            transition={{ duration: 0.15 }}
            className={cn(
              "flex items-center rounded-full py-1 pe-1.5 ps-3 text-xs font-medium md:text-sm",
              "bg-accent-500/10 text-accent-700 ring-1 ring-inset ring-accent-500/25",
              "dark:bg-accent-500/15 dark:text-accent-300"
            )}
          >
            {filter}
            <button
              type="button"
              onClick={() => onRemove(filter)}
              aria-label={removeLabel(filter)}
              className={cn(
                "ms-1.5 flex size-5 cursor-pointer items-center justify-center rounded-full",
                "transition-colors hover:bg-accent-500/20",
                "focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500"
              )}
            >
              <FaTimes className="size-3" aria-hidden />
            </button>
          </motion.span>
        ))}
      </AnimatePresence>

      {onClearAll && filters.length > 1 && (
        <button
          type="button"
          onClick={onClearAll}
          aria-label={clearAllLabel}
          className={cn(
            "flex cursor-pointer items-center rounded-full px-3 py-1 text-xs font-medium md:text-sm",
            "border border-gray-200 bg-white text-gray-600",
            "dark:border-gray-800 dark:bg-gray-900 dark:text-gray-300",
            "transition-colors hover:border-red-300 hover:bg-red-50 hover:text-red-600",
            "dark:hover:border-red-900 dark:hover:bg-red-950/40 dark:hover:text-red-400",
            "focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500"
          )}
        >
          <FaTrashAlt className="me-1.5 size-3" aria-hidden />
          {clearAllLabel}
        </button>
      )}
    </div>
  )
}
