"use client"

import { motion, useReducedMotion } from "framer-motion"
import Link from "next/link"
import { useEffect, useState } from "react"
import { FaArrowRight } from "react-icons/fa"

import { useTranslation } from "@/hooks/useTranslation"
import { cn } from "@/lib/utils"

const funLines = [
  'echo "Oops! This page is 404 not found-ish"',
  'echo "404: This is not the page you are looking for!"',
  'echo "cd /dev/null # Page not found"',
  'echo "cat ~/nowhere # No such file or directory"',
  'echo "git checkout --the-missing-page"',
  'echo "rm -rf ./this-page # Already gone!"',
  'echo "curl -I /404 | grep not-found"',
  'echo "find . -name missing-page # 0 results"',
  'echo "ls ~/404 # Not found"',
  'echo "exit 404 # Page not found-ish"',
  'echo "// TODO: Implement this page"',
  'echo "¯\\_(ツ)_/¯ # 404 not found"',
]

const persianLine = "این صفحه‌ای نیست که دنبالش هستید!"

/**
 * Reveals `text` one character at a time (restarting whenever the text changes).
 * With `enabled = false` (reduced motion) the full text is returned immediately.
 */
function useTypewriter(text: string, enabled: boolean, speedMs = 30) {
  const [count, setCount] = useState(0)

  useEffect(() => {
    // Restart from the beginning, so switching language does not flash a half-typed new line
    setCount(0)
    if (!enabled || !text) return

    let current = 0
    const id = window.setInterval(() => {
      current += 1
      setCount(current)
      if (current >= text.length) window.clearInterval(id)
    }, speedMs)

    return () => window.clearInterval(id)
  }, [text, enabled, speedMs])

  return enabled ? text.slice(0, count) : text
}

export default function NotFound() {
  // Empty on first render so the server and the first client paint match;
  // the real line is picked after mount.
  const [line, setLine] = useState("")
  const t = useTranslation()
  const reduceMotion = useReducedMotion()

  useEffect(() => {
    setLine(t.isRTL ? persianLine : funLines[Math.floor(Math.random() * funLines.length)])
  }, [t.isRTL])

  const typed = useTypewriter(line, !reduceMotion)

  return (
    <div className="relative flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="mb-2 select-none text-8xl font-black leading-none tracking-tight text-accent-600 dark:text-accent-400 md:text-9xl"
      >
        404
      </motion.div>

      <motion.h1
        initial={{ y: 12, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.15, duration: 0.4 }}
        className="mb-8 text-xl font-bold text-gray-900 dark:text-gray-100 md:text-2xl"
      >
        {t.home.notFound}
      </motion.h1>

      {/* Terminal */}
      <motion.div
        initial={{ y: 12, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.25, duration: 0.4 }}
        dir="ltr"
        className={cn(
          "mb-10 w-full max-w-xl overflow-hidden rounded-xl text-start",
          "border border-gray-800 bg-slate-950 shadow-md"
        )}
      >
        <div className="flex items-center gap-2 border-b border-white/10 bg-white/5 px-4 py-2.5">
          <span className="size-2.5 rounded-full bg-white/20" />
          <span className="size-2.5 rounded-full bg-white/20" />
          <span className="size-2.5 rounded-full bg-white/20" />
          <span className="ms-3 font-mono text-xs text-slate-400">~/404</span>
        </div>

        <div className="min-h-16 px-4 py-5 font-mono text-sm md:text-base">
          {/* Screen readers get the full line at once instead of letter by letter */}
          <span className="sr-only">{line}</span>
          <span aria-hidden="true">
            <span className="select-none text-accent-400">$</span>{" "}
            <span dir="auto" className="text-slate-100">
              {typed}
            </span>
            <span
              className={cn(
                "ms-0.5 inline-block h-4 w-2 translate-y-0.5 bg-accent-400",
                !reduceMotion && "animate-pulse"
              )}
            />
          </span>
        </div>
      </motion.div>

      <motion.div
        initial={{ y: 12, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.35, duration: 0.4 }}
      >
        <Link
          href="/"
          className={cn(
            "group inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-semibold text-white",
            "bg-accent-600 shadow-sm transition-colors duration-200 hover:bg-accent-700 dark:bg-accent-500 dark:hover:bg-accent-600",
            "active:scale-95",
            "focus-visible:outline-none focus-visible:ring-2",
            "focus-visible:ring-accent-500 focus-visible:ring-offset-2",
            "dark:focus-visible:ring-offset-black"
          )}
        >
          <span>{t.home.gohome}</span>
          <FaArrowRight
            aria-hidden="true"
            className={cn(
              "size-3 transition-transform duration-200",
              "rtl:rotate-180 group-hover:translate-x-1 rtl:group-hover:-translate-x-1"
            )}
          />
        </Link>
      </motion.div>
    </div>
  )
}
