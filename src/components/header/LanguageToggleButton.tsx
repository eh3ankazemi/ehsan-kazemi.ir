"use client"

import { AnimatePresence, motion } from "framer-motion"
import { useEffect, useState } from "react"
import { FaLanguage } from "react-icons/fa6"

import { useLanguageSwitch } from "@/hooks/useLanguageSwitch"
import { cn } from "@/lib/utils"

/**
 * Header button that switches between Persian and English.
 * Shows the current language code inside the button instead of hanging below it.
 */
export default function LanguageToggleButton() {
  const [mounted, setMounted] = useState(false)
  const { language, switchLanguage } = useLanguageSwitch()

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    return (
      <div
        className={cn(
          "h-11 w-11 animate-pulse rounded-xl",
          "border border-gray-200 bg-gray-100 dark:border-gray-800 dark:bg-gray-900"
        )}
      />
    )
  }

  return (
    <button
      type="button"
      onClick={switchLanguage}
      aria-label={language === "en" ? "Switch to Persian" : "Switch to English"}
      className={cn(
        "flex h-11 w-11 items-center justify-center rounded-xl",
        "border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900",
        "transition-colors duration-200 hover:bg-gray-100 dark:hover:bg-gray-800",
        "active:scale-95",
        "focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500",
        "focus-visible:ring-offset-2 dark:focus-visible:ring-offset-black"
      )}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={language}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.15 }}
          className="flex flex-col items-center gap-0.5"
        >
          <FaLanguage className="h-5 w-5 text-gray-600 dark:text-gray-300" aria-hidden />
          <span className="text-[9px] font-bold leading-none tracking-wide text-gray-500 dark:text-gray-400">
            {language === "en" ? "فارسی" : "English"}
          </span>
        </motion.span>
      </AnimatePresence>
    </button>
  )
}
