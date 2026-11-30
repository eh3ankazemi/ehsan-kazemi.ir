"use client"

import { motion, useReducedMotion } from "framer-motion"
import Link from "next/link"
import { FaArrowLeft, FaArrowRight, FaBookOpen, FaRegCalendarAlt } from "react-icons/fa"

import BlogTag from "@/components/blog/BlogTag"
import { useTranslation } from "@/hooks/useTranslation"
import { cn } from "@/lib/utils"
import type { BlogPostProps } from "@/lib/types"

/**
 * Blog post card: date + reading time, title, summary, tags and a "read" hint.
 * Uses logical Tailwind utilities (start/end) so it behaves correctly in RTL and LTR.
 */
export default function BlogPost({ slug, title, summary, date, tags, readingTime }: BlogPostProps) {
  const t = useTranslation()
  const reduceMotion = useReducedMotion()

  const Arrow = t.isRTL ? FaArrowLeft : FaArrowRight

  const parsedDate = date ? new Date(date) : null
  const formattedDate =
    parsedDate && !Number.isNaN(parsedDate.getTime())
      ? parsedDate.toLocaleDateString(t.isRTL ? "fa-IR" : "en-US", {
          year: "numeric",
          month: "long",
          day: "numeric",
        })
      : null

  return (
    <Link
      href={`/blog/${slug}`}
      className={cn(
        "group block h-full rounded-2xl",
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
          "relative flex h-full flex-col overflow-hidden rounded-2xl p-5 sm:p-6",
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
            "absolute inset-y-0 inset-s-0 w-1 origin-top scale-y-0 bg-accent-500",
            "transition-transform duration-300 group-hover:scale-y-100"
          )}
        />

        {/* Meta */}
        {(formattedDate || readingTime) && (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-500 dark:text-gray-400">
            {formattedDate && date && (
              <span className="inline-flex items-center gap-1.5">
                <FaRegCalendarAlt className="h-3 w-3" aria-hidden />
                <time dateTime={date}>{formattedDate}</time>
              </span>
            )}
            {formattedDate && readingTime && (
              <span aria-hidden className="h-1 w-1 rounded-full bg-gray-300 dark:bg-gray-700" />
            )}
            {readingTime && (
              <span className="inline-flex items-center gap-1.5">
                <FaBookOpen className="h-3 w-3" aria-hidden />
                {readingTime + t.minRead}
              </span>
            )}
          </div>
        )}

        {/* Title */}
        <h3
          className={cn(
            "mt-3 text-lg font-bold leading-snug text-gray-900 dark:text-white sm:text-xl",
            "transition-colors duration-200 group-hover:text-accent-600 dark:group-hover:text-accent-400"
          )}
        >
          {title}
        </h3>

        {/* Summary */}
        <p className="mt-2 line-clamp-2 text-sm leading-7 text-gray-600 dark:text-gray-400 sm:text-[15px]">
          {summary}
        </p>

        {/* Tags */}
        {tags && tags.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {tags.map(tag => (
              <BlogTag key={tag} tag={tag} />
            ))}
          </div>
        )}

        {/* Read more */}
        <div
          className={cn(
            "mt-auto flex items-center gap-2 pt-5 text-sm font-semibold",
            "text-accent-600 dark:text-accent-400"
          )}
        >
          <span>{t.post.readArticle}</span>
          <Arrow
            aria-hidden
            className={cn(
              "h-3 w-3 transition-transform duration-300",
              t.isRTL ? "group-hover:-translate-x-1" : "group-hover:translate-x-1"
            )}
          />
        </div>
      </motion.article>
    </Link>
  )
}
