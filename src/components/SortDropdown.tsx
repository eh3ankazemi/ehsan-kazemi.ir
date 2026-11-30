"use client"

import { AnimatePresence, motion } from "framer-motion"
import { useEffect, useId, useRef, useState } from "react"
import { FaCheck, FaChevronDown } from "react-icons/fa"

import { cn } from "@/lib/utils"

type SortOrder = "newest" | "oldest" | "asc" | "desc"

interface SortDropdownProps {
  sortOrder: SortOrder
  onChange: (order: SortOrder) => void
  options: { label: string; value: SortOrder }[]
}

/**
 * Dropdown for choosing a sort order (e.g. newest, oldest).
 * Keyboard support (↑ ↓ Home End Esc) and logical positioning for RTL layouts.
 */
export default function SortDropdown({ sortOrder, onChange, options }: SortDropdownProps) {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const dropdownId = useId()

  // Only listen while the list is open.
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

  // Move focus to the selected option when the list opens.
  useEffect(() => {
    if (!isDropdownOpen) return
    listRef.current?.querySelector<HTMLButtonElement>('[aria-selected="true"]')?.focus()
  }, [isDropdownOpen])

  const handleListKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const optionEls = Array.from(
      listRef.current?.querySelectorAll<HTMLButtonElement>('[role="option"]') ?? []
    )
    if (optionEls.length === 0) return

    const index = optionEls.indexOf(document.activeElement as HTMLButtonElement)

    let next: number | null = null
    if (e.key === "ArrowDown") next = (index + 1) % optionEls.length
    else if (e.key === "ArrowUp") next = (index - 1 + optionEls.length) % optionEls.length
    else if (e.key === "Home") next = 0
    else if (e.key === "End") next = optionEls.length - 1

    if (next !== null) {
      e.preventDefault()
      optionEls[next].focus()
    }
  }

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setIsDropdownOpen(prev => !prev)}
        aria-controls={dropdownId}
        aria-expanded={isDropdownOpen}
        aria-haspopup="listbox"
        className={cn(
          "flex w-full cursor-pointer items-center justify-between rounded-xl px-4 py-2.5",
          "border border-gray-200 bg-white text-sm font-medium text-gray-800",
          "dark:border-gray-800 dark:bg-gray-900 dark:text-gray-200",
          "transition-colors duration-200 active:scale-[0.98]",
          "hover:border-gray-300 hover:bg-gray-50 dark:hover:border-gray-700 dark:hover:bg-gray-800",
          "focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500",
          "focus-visible:ring-offset-2 dark:focus-visible:ring-offset-black"
        )}
      >
        <span>{options.find(option => option.value === sortOrder)?.label || "Sort"}</span>
        <motion.span
          animate={{ rotate: isDropdownOpen ? -180 : 0 }}
          transition={{ duration: 0.2 }}
          className="ms-2 flex"
        >
          <FaChevronDown className="text-xs text-gray-500 dark:text-gray-400" aria-hidden />
        </motion.span>
      </button>

      <AnimatePresence>
        {isDropdownOpen && (
          <motion.div
            ref={listRef}
            id={dropdownId}
            role="listbox"
            onKeyDown={handleListKeyDown}
            initial={{ opacity: 0, scale: 0.95, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -8 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
            className={cn(
              "absolute inset-e-0 z-50 mt-2 w-48 max-w-[calc(100vw-2rem)] origin-top overflow-hidden p-1 text-sm",
              "rounded-2xl border border-gray-200 bg-white/95 shadow-xl backdrop-blur-md",
              "dark:border-gray-800 dark:bg-gray-900/95"
            )}
          >
            {options.map(({ label, value }) => {
              const isSelected = sortOrder === value

              return (
                <button
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  key={value}
                  onClick={() => {
                    onChange(value)
                    setIsDropdownOpen(false)
                    triggerRef.current?.focus()
                  }}
                  className={cn(
                    "flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2.5 text-start",
                    "transition-colors duration-200",
                    "focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent-500",
                    isSelected
                      ? "bg-accent-500/10 font-semibold text-accent-700 dark:text-accent-300"
                      : "text-gray-800 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-800"
                  )}
                >
                  <span>{label}</span>
                  {isSelected && <FaCheck className="size-3.5" aria-hidden />}
                </button>
              )
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
