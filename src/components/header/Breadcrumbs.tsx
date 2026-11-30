"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

import { useTranslation } from "@/hooks/useTranslation"
import { cn } from "@/lib/utils"

// Only show breadcrumbs for /blog, /projects, /work and their subpaths
const ALLOWED_ROOTS = ["blog", "projects", "work"]

/**
 * Logo + (mobile only) a short trail of the current path.
 */
export default function Breadcrumbs() {
  const t = useTranslation()
  const pathname = usePathname()

  const segments = pathname.split("/").filter(Boolean)

  // Slugs are not validated here; invalid slugs 404 at the page level.
  const showBreadcrumbs = segments.length > 0 && ALLOWED_ROOTS.includes(segments[0])

  // On detail pages (/blog/<slug>, /projects/<slug>, /work/<slug>) the mobile header flips
  // to the page title on scroll (see Header), so the trail only spells out the root segment.
  const isDetailPage = segments.length === 2 && ALLOWED_ROOTS.includes(segments[0])
  const displaySegments = isDetailPage ? segments.slice(0, 1) : segments

  return (
    <div className="flex min-w-0 items-center gap-2 text-black dark:text-white">
      <Link
        href="/"
        className={cn(
          "shrink-0 text-lg font-bold",
          "transition-colors duration-200 hover:text-accent-600 dark:hover:text-accent-400"
        )}
      >
        {/* Short name on mobile, full name on desktop */}
        <span className="block md:hidden">{t.homeIntro.shortName}</span>
        <span className="hidden md:inline">{t.homeIntro.name}</span>
      </Link>

      {/* Trail: mobile only */}
      <span className="flex min-w-0 items-center gap-1.5 md:hidden">
        {showBreadcrumbs &&
          displaySegments.map((segment, i) => {
            const href = "/" + segments.slice(0, i + 1).join("/")

            // Segments (e.g. a tag slug) can be URL-encoded - decode so labels read as text.
            let decodedSegment = segment
            try {
              decodedSegment = decodeURIComponent(segment)
            } catch {
              // Malformed escape sequence - fall back to the raw segment
            }

            const label = decodedSegment
              .replace(/[-_]/g, " ")
              .replace(/\b\w/g, letter => letter.toUpperCase())

            // Only the last segment can be arbitrarily long (e.g. a tag name), so only it truncates.
            const isLastSegment = i === displaySegments.length - 1

            return (
              <span
                key={href}
                className={cn("flex items-center gap-1.5", isLastSegment && "min-w-0")}
              >
                <span
                  aria-hidden
                  className="shrink-0 font-mono text-sm text-gray-300 dark:text-gray-700"
                >
                  /
                </span>
                <Link
                  href={href}
                  className={cn(
                    "text-sm font-medium text-gray-700 dark:text-gray-300",
                    "decoration-accent-500/50 underline-offset-4 transition-colors duration-200",
                    "hover:text-accent-600 hover:underline dark:hover:text-accent-400",
                    isLastSegment && "min-w-0 truncate"
                  )}
                >
                  {label}
                </Link>
              </span>
            )
          })}
      </span>
    </div>
  )
}
