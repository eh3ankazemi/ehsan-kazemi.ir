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
 * Reveals `text` one character at a time.
 * With `enabled = false` (reduced motion) the full text is returned immediately.
 */
function useTypewriter(text: string, enabled: boolean, speedMs = 30) {
  const [count, setCount] = useState(0)

  useEffect(() => {
    if (!enabled) return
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
      {/* Soft glow behind the number */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/4 size-72 -translate-y-1/2 rounded-full bg-accent-500/20 blur-3xl md:size-96"
      />

      <motion.div
        initial={{ scale: 0.6, opacity: 0 }}
        animate={reduceMotion ? { scale: 1, opacity: 1 } : { scale: 1, opacity: 1, y: [0, -8, 0] }}
        transition={{
          scale: { type: "spring", stiffness: 200, damping: 20 },
          opacity: { duration: 0.4 },
          y: { duration: 4, repeat: Infinity, ease: "easeInOut", delay: 0.8 },
        }}
        className={cn(
          "relative mb-2 select-none text-8xl font-black leading-none tracking-tighter md:text-9xl",
          "bg-linear-to-b from-accent-400 to-accent-700 bg-clip-text text-transparent",
          "dark:from-accent-300 dark:to-accent-600"
        )}
      >
        404
      </motion.div>

      <motion.h1
        initial={{ y: 16, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2, duration: 0.4 }}
        className="relative mb-8 text-xl font-bold text-gray-900 md:text-2xl dark:text-gray-100"
      >
        {t.home.notFound}
      </motion.h1>

      {/* Terminal card */}
      <motion.div
        initial={{ y: 16, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.3, duration: 0.4 }}
        dir="ltr"
        className={cn(
          "relative mb-10 w-full max-w-xl overflow-hidden rounded-xl text-start",
          "border border-gray-300/70 bg-slate-950 shadow-2xl shadow-accent-500/10",
          "dark:border-white/10"
        )}
      >
        <div className="flex items-center gap-2 border-b border-white/10 bg-white/5 px-4 py-2.5">
          <span className="size-3 rounded-full bg-red-400/80" />
          <span className="size-3 rounded-full bg-yellow-400/80" />
          <span className="size-3 rounded-full bg-green-400/80" />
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
        initial={{ y: 16, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.4, duration: 0.4 }}
        className="relative"
      >
        <Link
          href="/"
          className={cn(
            "group inline-flex items-center gap-2 rounded-xl px-6 py-2.5",
            "bg-accent-600 font-semibold text-white dark:bg-accent-500",
            "shadow-lg shadow-accent-500/25 transition-all duration-200",
            "hover:bg-accent-700 hover:shadow-xl hover:shadow-accent-500/30 dark:hover:bg-accent-600",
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
              "size-3.5 transition-transform duration-200",
              "rtl:rotate-180 group-hover:translate-x-1 rtl:group-hover:-translate-x-1"
            )}
          />
        </Link>
      </motion.div>
    </div>
  )
}
