"use client"

import { motion } from "framer-motion"
import React from "react"
import { FaCalendarAlt, FaMapMarkerAlt } from "react-icons/fa"

const container = {
  hidden: { opacity: 1 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.12 },
  },
}

/**
 * Vertical timeline. The line sits on the inline-start edge, so it follows the page direction.
 * @param children - Timeline items, e.g. job positions, promotions, roles within a company.
 */
export function Timeline({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      role="list"
      aria-label="Work history timeline"
      className="relative ms-2 w-full max-w-4xl border-s-2 border-gray-200 dark:border-gray-800 sm:ms-4"
      variants={container}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.2 }}
    >
      {children}
    </motion.div>
  )
}

interface TimelineItemProps {
  title: string
  duration: string
  location: string
  children: React.ReactNode
}

/**
 * A single timeline entry, e.g. one role within a company.
 * @param title - Title of the role
 * @param duration - Duration of the role, e.g. "Jan 2020 - Present"
 * @param location - Location of the role, e.g. "New York, NY"
 * @param children - Content of the role, e.g. a bulleted list of responsibilities
 */
export function TimelineItem({ title, duration, location, children }: TimelineItemProps) {
  return (
    <motion.div
      role="listitem"
      variants={{
        hidden: { opacity: 0, y: 20 },
        show: { opacity: 1, y: 0 },
      }}
      transition={{ duration: 0.45, ease: "easeOut" }}
      className="relative mb-6 ps-6 sm:ps-10"
    >
      {/* Dot, centered on the line */}
      <motion.span
        aria-hidden
        className="absolute -start-2.5 top-6 h-4.5 w-4.5 rounded-full border-2 border-white bg-accent-500 shadow-sm dark:border-gray-950 dark:bg-accent-400"
        initial={{ scale: 0 }}
        whileInView={{ scale: 1 }}
        viewport={{ once: true }}
        transition={{ type: "spring", stiffness: 300, damping: 20 }}
      />

      <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900/60 sm:p-5">
        <h3 className="mb-2 mt-0 text-lg font-bold leading-snug text-gray-900 dark:text-white sm:text-xl">
          {title}
        </h3>

        <div className="mb-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-gray-500 dark:text-gray-400">
          <span className="flex items-center gap-1.5">
            <FaCalendarAlt className="h-3.5 w-3.5 shrink-0" aria-hidden />
            <span>{duration}</span>
          </span>
          <span className="flex items-center gap-1.5">
            <FaMapMarkerAlt className="h-3.5 w-3.5 shrink-0" aria-hidden />
            <span>{location}</span>
          </span>
        </div>

        <div className="text-sm leading-7 text-gray-700 dark:text-gray-300 sm:text-base">
          {children}
        </div>
      </div>
    </motion.div>
  )
}
