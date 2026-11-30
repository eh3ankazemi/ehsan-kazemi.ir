"use client"

import Link from "next/link"
import { FaArrowLeft } from "react-icons/fa"
import { useTranslation } from "@/hooks/useTranslation"
import { cn } from "@/lib/utils"

interface BackToPageButtonProps {
  pageUrl: string
}

/**
 * A functional component that renders a "Back to Page" button with a link to a specified page.
 * The arrow flips automatically in RTL layouts so it always points "back".
 * @param pageUrl - The URL to which the button should link (e.g., "/projects").
 */
export default function BackToPageButton({ pageUrl }: BackToPageButtonProps) {
  const pageName = pageUrl.split("/").filter(Boolean).pop() || "page"
  const t = useTranslation()

  const pageLabel = t.navigation[pageName as keyof typeof t.navigation]
  // Avoid rendering "Back undefined" when a page has no translation key.
  const label = [t.navigation.back, typeof pageLabel === "string" ? pageLabel : ""]
    .filter(Boolean)
    .join(" ")

  return (
    <Link
      href={pageUrl}
      className={cn(
        "group mb-8 inline-flex items-center gap-2 rounded-full px-3 py-1.5",
        "text-sm font-semibold text-accent-600 dark:text-accent-400",
        "border border-transparent transition-all duration-200",
        "hover:border-accent-200 hover:bg-accent-50 dark:hover:border-accent-500/20 dark:hover:bg-accent-500/10",
        "focus-visible:outline-none focus-visible:ring-2",
        "focus-visible:ring-accent-500 focus-visible:ring-offset-2",
        "dark:focus-visible:ring-offset-black"
      )}
    >
      <FaArrowLeft
        aria-hidden="true"
        className={cn(
          "size-3.5 transition-transform duration-200",
          "rtl:rotate-180 group-hover:-translate-x-1 rtl:group-hover:translate-x-1"
        )}
      />
      <span>{label}</span>
    </Link>
  )
}
