"use client"

import { motion, useReducedMotion } from "framer-motion"
import Image from "next/image"
import Link from "next/link"
import { FaCalendarAlt, FaMapMarkerAlt } from "react-icons/fa"

import { useTranslation } from "@/hooks/useTranslation"
import { calculateDuration, cn } from "@/lib/utils"

interface WorkItemProps {
  slug: string
  company: string
  title: string
  start: string
  end: string
  description: string
  locations?: string[]
  logoUrl?: string
}

/**
 * Work experience card: logo, role + company, period, locations and a short description.
 */
export default function WorkItem({
  slug,
  company,
  title,
  start,
  end,
  description,
  locations,
  logoUrl,
}: WorkItemProps) {
  const t = useTranslation()
  const reduceMotion = useReducedMotion()
  const isCurrent = end === "Present"

  return (
    <Link
      href={`/work/${slug}`}
      className={cn(
        "group block rounded-2xl",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500",
        "focus-visible:ring-offset-2 dark:focus-visible:ring-offset-black"
      )}
    >
      <motion.article
        initial={{ opacity: 0, y: reduceMotion ? 0 : 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        whileHover={reduceMotion ? undefined : { y: -3 }}
        whileTap={{ scale: 0.99 }}
        className={cn(
          "relative overflow-hidden rounded-2xl p-5 sm:p-6",
          "border border-gray-200 bg-white shadow-sm",
          "dark:border-gray-800 dark:bg-gray-900/60",
          "transition-[border-color,box-shadow,background-color] duration-300",
          "hover:border-accent-500/50 hover:shadow-lg hover:shadow-black/5",
          "dark:hover:border-accent-500/50 dark:hover:bg-gray-900 dark:hover:shadow-black/30"
        )}
      >
        {/* Accent bar on the inline-start edge, grows on hover */}
        <span
          aria-hidden
          className={cn(
            "absolute inset-y-0 start-0 w-1 origin-top scale-y-0 bg-accent-500",
            "transition-transform duration-300 group-hover:scale-y-100"
          )}
        />

        {/* Header */}
        <div className="flex items-center gap-3.5">
          {logoUrl && (
            <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-gray-200 bg-gray-50 dark:border-gray-800 dark:bg-gray-800">
              <Image
                src={logoUrl}
                alt={`${company} logo`}
                width={32}
                height={32}
                className="rounded-md object-cover"
              />
            </div>
          )}

          <div className="min-w-0 flex-1">
            <h3
              className={cn(
                "text-lg font-bold leading-snug text-gray-900 dark:text-white sm:text-xl",
                "transition-colors duration-200 group-hover:text-accent-600 dark:group-hover:text-accent-400"
              )}
            >
              {title}
            </h3>
            <p className="mt-0.5 text-sm font-medium text-gray-500 dark:text-gray-400">{company}</p>
          </div>

          {isCurrent && (
            <span className="hidden shrink-0 items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300 sm:inline-flex">
              <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              {t.isRTL ? "فعلی" : "Current"}
            </span>
          )}
        </div>

        {/* Meta */}
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-gray-500 dark:text-gray-400">
          <span className="inline-flex items-center gap-2">
            <FaCalendarAlt className="h-3.5 w-3.5" aria-hidden />
            <span>
              {start} – {end}
            </span>
            <span aria-hidden className="h-1 w-1 rounded-full bg-gray-300 dark:bg-gray-700" />
            <span>{calculateDuration(start, end, t.isRTL ? "fa" : "en")}</span>
          </span>

          {locations && locations.length > 0 && (
            <span className="inline-flex items-center gap-2">
              <FaMapMarkerAlt className="h-3.5 w-3.5" aria-hidden />
              <span>{locations.join(", ")}</span>
            </span>
          )}
        </div>

        <p className="mt-4 text-[15px] leading-7 text-gray-700 dark:text-gray-300">{description}</p>
      </motion.article>
    </Link>
  )
}
