"use client"

import { motion, useReducedMotion } from "framer-motion"
import Image from "next/image"
import Link from "next/link"
import { useState } from "react"
import { FaArrowLeft, FaArrowRight, FaCalendarAlt } from "react-icons/fa"

import TechBadge from "@/components/TechBadge"
import { useTranslation } from "@/hooks/useTranslation"
import { calculateDuration, cn, formatDuration } from "@/lib/utils"

interface ProjectTileProps {
  slug: string
  title: string
  image: string
  description?: string
  techStack?: string[]
  startDate?: string
  endDate?: string
  priority?: boolean
}

const MAX_BADGES = 5

/**
 * Project card: cover image (with an "explore" overlay on hover or keyboard focus), title,
 * summary, localized dates + duration and a short tech-stack list.
 */
export default function ProjectTile({
  slug,
  title,
  image,
  description,
  techStack,
  startDate,
  endDate,
  priority = false,
}: ProjectTileProps) {
  const t = useTranslation()
  const reduceMotion = useReducedMotion()
  const [imageFailed, setImageFailed] = useState(false)

  const language = t.isRTL ? "fa" : "en"
  // In RTL the "forward" arrow points left.
  const Arrow = t.isRTL ? FaArrowLeft : FaArrowRight

  const visibleTechStack = techStack?.slice(0, MAX_BADGES) ?? []
  const hiddenTechStack = techStack?.slice(MAX_BADGES) ?? []

  return (
    <Link
      href={`/projects/${slug}`}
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
          "relative flex h-full flex-col overflow-hidden rounded-2xl",
          "border border-gray-200 bg-white shadow-sm",
          "dark:border-gray-800 dark:bg-gray-900/60",
          "transition-[border-color,box-shadow,background-color] duration-300",
          "hover:border-accent-500/50 hover:shadow-lg hover:shadow-black/5",
          "dark:hover:border-accent-500/50 dark:hover:bg-gray-900 dark:hover:shadow-black/30"
        )}
      >
        {/* Cover */}
        <div className="relative h-48 w-full overflow-hidden border-b border-gray-200 bg-gray-100 dark:border-gray-800 dark:bg-gray-950">
          {imageFailed ? (
            // Broken or missing image: show an accent-tinted placeholder instead of an empty box.
            <div
              aria-hidden="true"
              className="absolute inset-0 flex items-center justify-center bg-linear-to-br from-accent-400/30 to-accent-700/30 text-5xl font-black text-accent-600/60 dark:text-accent-400/60"
            >
              {title.trim().charAt(0).toUpperCase()}
            </div>
          ) : (
            <Image
              src={image}
              // The title is already announced by the heading below, so the cover is decorative.
              alt={title}
              fill
              sizes="(max-width: 640px) 100vw, 50vw"
              priority={priority}
              onError={() => setImageFailed(true)}
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
          )}

          <div
            aria-hidden="true"
            className={cn(
              "absolute inset-0 flex items-center justify-center gap-2 bg-slate-950/55 text-white",
              "opacity-0 transition-opacity duration-300",
              "group-hover:opacity-100 group-focus-visible:opacity-100"
            )}
          >
            <span className="text-base font-semibold">{t.exploreProject}</span>
            <Arrow className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-x-0.5 ltr:group-hover:translate-x-0.5 rtl:group-hover:-translate-x-1" />
          </div>
        </div>

        {/* Body. dir="auto" lets Persian projects read right-to-left and English ones left-to-right,
            whatever language the interface is currently in. */}
        <div className="flex flex-1 flex-col gap-3 p-5">
          <h3
            dir="auto"
            className={cn(
              "text-lg font-bold leading-snug text-gray-900 dark:text-white",
              "transition-colors duration-200 group-hover:text-accent-600 dark:group-hover:text-accent-400"
            )}
          >
            {title}
          </h3>

          {description && (
            <p
              dir="auto"
              className="line-clamp-2 text-sm leading-7 text-gray-600 dark:text-gray-400"
            >
              {description}
            </p>
          )}

          {startDate && endDate && (
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-gray-500 dark:text-gray-400">
              <FaCalendarAlt className="h-3 w-3" aria-hidden="true" />
              <span>{formatDuration(startDate, endDate)[language]}</span>
              <span
                aria-hidden="true"
                className="h-1 w-1 rounded-full bg-gray-300 dark:bg-gray-700"
              />
              <span>{calculateDuration(startDate, endDate, language)}</span>
            </div>
          )}

          {visibleTechStack.length > 0 && (
            <div className="mt-auto flex flex-wrap gap-2 pt-2">
              {visibleTechStack.map(techName => (
                <TechBadge key={techName} techName={techName} variant="small" />
              ))}
              {hiddenTechStack.length > 0 && (
                <span
                  title={hiddenTechStack.join(", ")}
                  aria-label={hiddenTechStack.join(", ")}
                  className="flex items-center rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-semibold text-gray-600 dark:bg-gray-800 dark:text-gray-300"
                >
                  +{hiddenTechStack.length}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Accent line that grows from the center on hover */}
        <span
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-0.5 origin-center scale-x-0 bg-linear-to-r from-accent-400 to-accent-600 transition-transform duration-300 group-hover:scale-x-100"
        />
      </motion.article>
    </Link>
  )
}
