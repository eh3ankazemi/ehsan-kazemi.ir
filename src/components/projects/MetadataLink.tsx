"use client"

import Link from "next/link"
import { FaAndroid, FaBook, FaClock, FaGithub, FaStore, FaUsers, FaUserTie } from "react-icons/fa"

import { useTranslation } from "@/hooks/useTranslation"
import { cn } from "@/lib/utils"
import type { ProjectFrontmatter } from "@/lib/schemas"
import type { LocalizedDuration } from "@/lib/utils"
import type { ComponentType } from "react"

const chipClass = cn(
  "inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm",
  "border border-gray-200 bg-white text-gray-700",
  "dark:border-gray-800 dark:bg-gray-900 dark:text-gray-200"
)

const linkClass = cn(
  chipClass,
  "font-medium transition-colors duration-200",
  "hover:border-accent-500/60 hover:text-accent-600 dark:hover:text-accent-400",
  "focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500"
)

/** Icon + "label value" chip. */
function InfoChip({
  icon: Icon,
  label,
  value,
}: {
  icon: ComponentType<{ className?: string }>
  label: string
  value: string | number
}) {
  return (
    <div className={chipClass}>
      <Icon className="h-3.5 w-3.5 text-accent-600 dark:text-accent-400" aria-hidden />
      <span>
        <strong className="font-semibold">{label}</strong> {value}
      </span>
    </div>
  )
}

/**
 * Project metadata row: team size, role, duration and links to the repository / live paper.
 */
export function MetadataLink({
  frontmatter,
  duration,
}: {
  frontmatter: ProjectFrontmatter
  duration: LocalizedDuration
}) {
  const t = useTranslation()

  return (
    <div className="mb-8 flex flex-wrap items-center justify-center gap-2.5">
      {frontmatter.teamSize && (
        <InfoChip icon={FaUsers} label={t.project.team} value={frontmatter.teamSize} />
      )}

      {frontmatter.role && (
        <InfoChip icon={FaUserTie} label={t.project.role} value={frontmatter.role} />
      )}

      <InfoChip
        icon={FaClock}
        label={t.project.duration}
        value={t.isRTL ? duration.fa : duration.en}
      />

      {frontmatter.githubUrl && (
        <Link
          href={frontmatter.githubUrl}
          rel="noopener noreferrer"
          target="_blank"
          className={linkClass}
        >
          <FaGithub className="h-3.5 w-3.5" aria-hidden />
          <span>{t.project.viewgit}</span>
        </Link>
      )}

      {frontmatter.paperUrl && (
        <Link
          href={frontmatter.paperUrl}
          rel="noopener noreferrer"
          target="_blank"
          className={linkClass}
        >
          <FaBook className="h-3.5 w-3.5" aria-hidden />
          <span>{t.project.view}</span>
        </Link>
      )}

      {frontmatter.cafebazaar && (
        <Link
          href={frontmatter.cafebazaar}
          rel="noopener noreferrer"
          target="_blank"
          className={linkClass}
        >
          <FaStore className="h-3.5 w-3.5" aria-hidden />
          <span>{t.project.viewCafeBazaar}</span>
        </Link>
      )}

      {frontmatter.myket && (
        <Link
          href={frontmatter.myket}
          rel="noopener noreferrer"
          target="_blank"
          className={linkClass}
        >
          <FaAndroid className="h-3.5 w-3.5" aria-hidden />
          <span>{t.project.viewMyket}</span>
        </Link>
      )}
    </div>
  )
}
