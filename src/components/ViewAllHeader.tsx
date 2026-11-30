"use client"

import Link from "next/link"
import { FaArrowRight } from "react-icons/fa"

import { useTranslation } from "@/hooks/useTranslation"
import { cn } from "@/lib/utils"

interface ViewAllButtonProps {
  title: string
  pageUrl: string
  itemCount: number
}

/**
 * Section header with a "View All" link.
 * A plain row with an accent bar and a hairline underneath (no heavy card), so the sections
 * stay light. The arrow flips and slides in the right direction for RTL and LTR.
 * @param title - The section title (e.g., "Recent Work").
 * @param pageUrl - The page the link points to (e.g., "/projects").
 * @param itemCount - Total number of items, shown as a badge on the link.
 */
export default function ViewAllHeader({ title, pageUrl, itemCount }: ViewAllButtonProps) {
  const t = useTranslation()

  return (
    <div className="mb-6 flex items-center justify-between gap-3 border-b border-gray-200 pb-4 dark:border-gray-800">
      <div className="flex min-w-0 items-center gap-3">
        <span aria-hidden="true" className="h-6 w-1 shrink-0 rounded-full bg-accent-500" />
        <h2 className="truncate text-2xl font-bold text-slate-900 dark:text-white md:text-3xl rtl:tracking-normal">
          {title}
        </h2>
      </div>

      <Link
        href={pageUrl}
        className={cn(
          "group flex shrink-0 items-center gap-2 rounded-full px-3 py-1.5 text-sm font-semibold",
          "border border-gray-200 bg-white text-gray-700",
          "dark:border-gray-800 dark:bg-gray-900 dark:text-gray-200",
          "transition-colors duration-200",
          "hover:border-accent-500/60 hover:text-accent-700 dark:hover:text-accent-300",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-black"
        )}
      >
        <span>{t.home.view}</span>
        <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-accent-500 px-1.5 py-0.5 text-[10px] font-bold text-white">
          {itemCount}
        </span>
        <FaArrowRight
          aria-hidden="true"
          className={cn(
            "size-3 transition-transform duration-200",
            "rtl:rotate-180 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5"
          )}
        />
      </Link>
    </div>
  )
}
