"use client"

import { AnimatePresence, motion } from "framer-motion"
import { useEffect, useId, useRef, useState } from "react"
import { FaBroom, FaCheck, FaChevronDown } from "react-icons/fa"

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
 * Dropdown for filtering a list: pick several items, then apply or clear.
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
          "relative flex w-full cursor-pointer items-center justify-between rounded-xl border px-4 py-2.5",
          "text-sm font-medium text-gray-800 dark:text-gray-200",
          "transition-colors duration-200 active:scale-[0.98]",
          "focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500",
          "focus-visible:ring-offset-2 dark:focus-visible:ring-offset-black",
          hasSelection
            ? "border-accent-500/60 bg-accent-500/10 hover:bg-accent-500/15"
            : cn(
                "border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900",
                "hover:border-gray-300 hover:bg-gray-50",
                "dark:hover:border-gray-700 dark:hover:bg-gray-800"
              )
        )}
      >
        <span className="truncate">
          {hasSelection ? `${selectedItems.length} ${t.filter.selected}` : placeholder}
        </span>
        <motion.span
          animate={{ rotate: isDropdownOpen ? -180 : 0 }}
          transition={{ duration: 0.2 }}
          className="ms-2 flex shrink-0"
        >
          <FaChevronDown className="text-xs text-gray-500 dark:text-gray-400" aria-hidden />
        </motion.span>

        {/* Result count badge */}
        <span
          className={cn(
            "absolute -top-2 -inset-e-2 flex h-6 min-w-6 items-center justify-center rounded-full px-1",
            "bg-accent-600 text-xs font-bold text-white dark:bg-accent-500",
            "border-2 border-white dark:border-black"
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
            initial={{ opacity: 0, scale: 0.95, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -8 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
            className={cn(
              "absolute inset-s-0 z-10 mt-2 w-64 max-w-[calc(100vw-2rem)] origin-top space-y-3 p-2",
              "rounded-2xl border border-gray-200 bg-white/95 shadow-xl backdrop-blur-md",
              "dark:border-gray-800 dark:bg-gray-900/95"
            )}
          >
            <div className="custom-scrollbar max-h-48 space-y-0.5 overflow-y-auto pe-2">
              {items.map(({ name, count }) => (
                <label
                  key={name}
                  className={cn(
                    "group flex cursor-pointer items-center gap-3 rounded-lg px-2 py-2",
                    "transition-colors duration-200 hover:bg-gray-100 dark:hover:bg-gray-800"
                  )}
                >
                  <span className="relative inline-block size-5 shrink-0">
                    <input
                      type="checkbox"
                      checked={selectedItems.includes(name)}
                      onChange={() => onToggle(name)}
                      className="peer absolute z-10 size-full cursor-pointer opacity-0"
                    />
                    <span
                      className={cn(
                        "block size-full rounded-md border border-gray-300 dark:border-gray-600",
                        "peer-checked:border-accent-600 peer-checked:bg-accent-600",
                        "peer-focus-visible:ring-2 peer-focus-visible:ring-accent-500 peer-focus-visible:ring-offset-1",
                        "transition-all duration-200"
                      )}
                    />
                    <FaCheck className="pointer-events-none absolute inset-0 size-full p-1 text-white opacity-0 transition-opacity duration-200 peer-checked:opacity-100" />
                  </span>
                  <span className="flex-1 text-sm font-medium text-gray-800 transition-colors group-hover:text-accent-600 dark:text-gray-200 dark:group-hover:text-accent-400">
                    {name}
                  </span>
                  <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-600 dark:bg-gray-800 dark:text-gray-300">
                    {count}
                  </span>
                </label>
              ))}
            </div>

            <div className="flex items-center justify-between border-t border-gray-200 pt-3 dark:border-gray-800">
              <button
                type="button"
                onClick={handleApply}
                className={cn(
                  "cursor-pointer rounded-xl bg-accent-600 px-4 py-2 text-sm font-medium text-white",
                  "transition-colors duration-200 hover:bg-accent-700 active:scale-95 dark:bg-accent-500 dark:hover:bg-accent-600",
                  "focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500",
                  "focus-visible:ring-offset-2 dark:focus-visible:ring-offset-gray-900"
                )}
              >
                {t.filter.apply}
              </button>

              <button
                type="button"
                onClick={onClear}
                disabled={!hasSelection}
                title={t.filter.clearFilters}
                className={cn(
                  "flex cursor-pointer items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium",
                  "text-gray-600 dark:text-gray-300",
                  "transition-colors duration-200 active:scale-95",
                  "hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-950/30 dark:hover:text-red-400",
                  "disabled:pointer-events-none disabled:opacity-40",
                  "focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500",
                  "focus-visible:ring-offset-2 dark:focus-visible:ring-offset-gray-900"
                )}
              >
                <FaBroom aria-hidden />
                {t.filter.clear}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
