"use client"

import { motion, AnimatePresence } from "framer-motion"
import { useEffect, useId, useRef, useState } from "react"
import { FaChevronDown, FaBroom, FaCheck } from "react-icons/fa"
import { useTranslation } from "@/hooks/useTranslation"
import { cn } from "@/lib/utils"

interface FilterDropdownProps {
  items: { name: string; count: number }[]
  selectedItems: string[]
  onToggle: (item: string) => void
  onApply: () => void
  onClear: () => void
  placeholder: string
  resultCount: number
}

/**
 * FilterDropdown component that provides a dropdown for filtering items.
 * It allows users to select multiple items and apply or clear the filters.
 * Uses logical (start/end) positioning so it works in both LTR and RTL layouts.
 */
export default function FilterDropdown({
  items,
  selectedItems,
  onToggle,
  onApply,
  onClear,
  placeholder,
  resultCount,
}: FilterDropdownProps) {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const dropdownId = useId()
  const t = useTranslation()

  const hasSelection = selectedItems.length > 0

  // Only listen while the panel is open.
  useEffect(() => {
    if (!isDropdownOpen) return

    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsDropdownOpen(false)
      }
    }

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsDropdownOpen(false)
        // Give focus back to the button that opened the panel.
        triggerRef.current?.focus()
      }
    }

    document.addEventListener("mousedown", handleClickOutside)
    document.addEventListener("keydown", handleEscape)
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
      document.removeEventListener("keydown", handleEscape)
    }
  }, [isDropdownOpen])

  // Close the dropdown when filters are applied
  const handleApply = () => {
    onApply()
    setIsDropdownOpen(false)
  }

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setIsDropdownOpen(prev => !prev)}
        aria-controls={dropdownId}
        aria-expanded={isDropdownOpen}
        aria-haspopup="dialog"
        className={cn(
          "cursor-pointer flex items-center justify-between relative w-full",
          "border rounded-lg px-4 py-2.5",
          "shadow-sm hover:shadow-md transition-all duration-200 active:scale-98",
          "text-sm font-medium text-gray-800 dark:text-gray-200",
          "focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500",
          "focus-visible:ring-offset-2 dark:focus-visible:ring-offset-black",
          hasSelection
            ? "border-accent-500/60 bg-accent-500/10 hover:bg-accent-500/15"
            : cn(
                "border-gray-300 dark:border-gray-700 bg-gray-100 dark:bg-gray-800",
                "hover:bg-gray-200 dark:hover:bg-gray-700",
                "hover:border-gray-400 dark:hover:border-gray-600"
              )
        )}
      >
        <span className="truncate">
          {hasSelection ? `${selectedItems.length} ${t.filter.selected}` : placeholder}
        </span>
        <motion.div
          animate={{ rotate: isDropdownOpen ? -180 : 0 }}
          transition={{ duration: 0.2 }}
          className="ms-2 shrink-0"
        >
          <FaChevronDown className="text-sm" />
        </motion.div>
        <span
          className={cn(
            "absolute -top-2 -inset-e-2 bg-accent-600 dark:bg-accent-500 text-white",
            "text-xs font-bold rounded-full min-w-6 h-6 px-1 flex items-center justify-center",
            "shadow-md border border-white dark:border-black"
          )}
          title={t.filter.results.replace("{count}", String(resultCount))}
        >
          {resultCount}
        </span>
      </button>

      <AnimatePresence>
        {isDropdownOpen && (
          <motion.div
            id={dropdownId}
            role="dialog"
            aria-label={placeholder}
            initial={{ opacity: 0, scale: 0.95, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -10 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
            className={cn(
              "origin-top absolute inset-s-0 z-10 mt-2 w-64 max-w-[calc(100vw-2rem)] p-2 space-y-3",
              "bg-white/95 dark:bg-gray-800/95",
              "border border-gray-300 dark:border-gray-700",
              "rounded-xl shadow-xl backdrop-blur-md"
            )}
          >
            <div className="max-h-48 overflow-y-auto pe-2 space-y-1 custom-scrollbar">
              {items.map(({ name, count }) => (
                <label
                  key={name}
                  className={cn(
                    "flex items-center gap-3 cursor-pointer group py-2 px-2",
                    "rounded-md hover:bg-gray-100 dark:hover:bg-gray-700/50",
                    "transition-colors duration-200"
                  )}
                >
                  <span className="relative inline-block w-5 h-5 shrink-0">
                    <input
                      type="checkbox"
                      checked={selectedItems.includes(name)}
                      onChange={() => onToggle(name)}
                      className="peer absolute opacity-0 w-full h-full z-10 cursor-pointer"
                    />
                    <span
                      className={cn(
                        "block w-full h-full rounded border border-gray-400 dark:border-gray-500",
                        "peer-checked:bg-accent-600 peer-checked:border-accent-600",
                        "peer-focus-visible:ring-2 peer-focus-visible:ring-accent-500 peer-focus-visible:ring-offset-1",
                        "transition-all duration-200"
                      )}
                    />
                    <FaCheck className="absolute inset-0 w-full h-full p-1 text-white opacity-0 peer-checked:opacity-100 transition-opacity duration-200 pointer-events-none" />
                  </span>
                  <span className="flex-1 text-gray-800 dark:text-gray-200 text-sm font-medium transition-colors group-hover:text-accent-600 dark:group-hover:text-accent-400">
                    {name}
                  </span>
                  <span className="rounded-full bg-gray-200 px-2 py-0.5 text-xs font-medium text-gray-600 dark:bg-gray-700 dark:text-gray-300">
                    {count}
                  </span>
                </label>
              ))}
            </div>
            <div className="flex justify-between items-center pt-3 border-t border-gray-200 dark:border-gray-700">
              <button
                type="button"
                onClick={handleApply}
                className={cn(
                  "px-4 py-2 rounded-lg cursor-pointer text-sm font-medium",
                  "bg-accent-600 dark:bg-accent-500 text-white",
                  "hover:bg-accent-700 dark:hover:bg-accent-600",
                  "shadow-sm hover:shadow-md transition-all duration-200 active:scale-95",
                  "focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500",
                  "focus-visible:ring-offset-2 dark:focus-visible:ring-offset-gray-800"
                )}
              >
                {t.filter.apply}
              </button>
              <button
                type="button"
                onClick={onClear}
                disabled={!hasSelection}
                className={cn(
                  "flex items-center gap-1.5 px-3 py-2 rounded-lg cursor-pointer",
                  "text-sm font-medium text-gray-600 dark:text-gray-300",
                  "hover:text-red-500 dark:hover:text-red-400",
                  "hover:bg-red-50 dark:hover:bg-red-950/30",
                  "transition-all duration-200 active:scale-95",
                  "disabled:pointer-events-none disabled:opacity-40",
                  "focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500",
                  "focus-visible:ring-offset-2 dark:focus-visible:ring-offset-gray-800"
                )}
                title={t.filter.clearFilters}
              >
                <FaBroom />
                {t.filter.clear}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
