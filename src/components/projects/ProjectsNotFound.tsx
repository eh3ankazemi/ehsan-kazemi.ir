"use client"

import Link from "next/link"
import { FaArrowLeft, FaArrowRight } from "react-icons/fa"

import { useTranslation } from "@/hooks/useTranslation"

/**
 * Shown when the requested projects page number does not exist.
 */
export default function ProjectsNotFound() {
  const t = useTranslation()
  const Arrow = t.isRTL ? FaArrowRight : FaArrowLeft

  const title = t.isRTL ? "صفحه‌ی موردنظر پیدا نشد" : "Projects page not found"
  const description = t.isRTL
    ? "صفحه‌ای که دنبالش بودید وجود ندارد. به اولین صفحه‌ی پروژه‌ها برگردید."
    : "The page you requested does not exist. Please return to the first page of projects."
  const cta = t.isRTL ? "بازگشت به پروژه‌ها" : "Back to projects"

  return (
    <div className="relative flex min-h-[60vh] flex-col items-center justify-center overflow-hidden px-4 text-center">
      <span
        aria-hidden
        className="pointer-events-none absolute select-none text-[9rem] font-black leading-none text-gray-900/5 dark:text-white/5 sm:text-[12rem]"
      >
        404
      </span>

      <div className="relative">
        <h2 className="mb-3 text-2xl font-bold text-gray-900 dark:text-white sm:text-3xl">
          {title}
        </h2>
        <p className="mx-auto mb-8 max-w-md leading-7 text-gray-600 dark:text-gray-400">
          {description}
        </p>

        <Link
          href="/projects"
          className="inline-flex items-center gap-2 rounded-full bg-accent-500 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-accent-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-400 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-black"
        >
          <Arrow className="h-3 w-3" aria-hidden />
          {cta}
        </Link>
      </div>
    </div>
  )
}
