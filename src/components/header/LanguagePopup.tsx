"use client"

import { AnimatePresence, motion } from "framer-motion"
import { useEffect, useState } from "react"
import { FaLanguage } from "react-icons/fa"
import { FaX } from "react-icons/fa6"

import { useLanguageSwitch } from "@/hooks/useLanguageSwitch"

// Same key as before, so people who already saw the popup do not see it again.
const VISITED_KEY = "visited"

/**
 * First-visit suggestion: shown once to visitors on the Persian site, offering the English version.
 */
export default function LanguagePopup() {
  const { language, switchLanguage } = useLanguageSwitch()
  const [show, setShow] = useState(false)

  useEffect(() => {
    // Only suggest English while the Persian version is showing
    if (language !== "fa") {
      setShow(false)
      return
    }

    try {
      if (!localStorage.getItem(VISITED_KEY)) {
        localStorage.setItem(VISITED_KEY, "true")
        setShow(true)
      }
    } catch {
      // localStorage unavailable (private mode / blocked): never show, to avoid nagging on every visit
    }
  }, [language])

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          key="language-popup"
          dir="ltr"
          role="dialog"
          aria-label="Language suggestion"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 24 }}
          transition={{ type: "spring", stiffness: 260, damping: 24 }}
          className="fixed bottom-4 left-4 right-4 z-50 w-auto rounded-2xl border border-zinc-200 bg-white p-5 shadow-xl dark:border-zinc-800 dark:bg-zinc-900 sm:bottom-6 sm:left-6 sm:right-auto sm:w-90"
        >
          <button
            type="button"
            onClick={() => setShow(false)}
            aria-label="Dismiss language suggestion"
            className="absolute right-3 top-3 rounded-md p-1.5 text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-white"
          >
            <FaX className="h-3.5 w-3.5" />
          </button>

          <div className="mb-4 flex items-center gap-3 pr-6">
            <div className="rounded-xl bg-accent-500/10 p-3">
              <FaLanguage className="h-6 w-6 text-accent-600 dark:text-accent-400" />
            </div>

            <div>
              <h3 className="font-semibold text-zinc-900 dark:text-white">English available</h3>
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                You can browse this website in English.
              </p>
            </div>
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={event => {
                setShow(false)
                switchLanguage(event)
              }}
              className="flex-1 rounded-xl bg-accent-600 px-4 py-2.5 text-center text-sm font-medium text-white transition hover:bg-accent-700"
            >
              Switch to English
            </button>

            <button
              type="button"
              onClick={() => setShow(false)}
              className="rounded-xl border border-zinc-300 px-4 py-2.5 text-sm text-zinc-700 transition hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              Stay here
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
