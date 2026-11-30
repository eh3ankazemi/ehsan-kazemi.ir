import Link from "next/link"
import React from "react"
import { FaChevronLeft, FaChevronRight } from "react-icons/fa"

import { cn } from "@/lib/utils"

interface PaginationControlsProps {
  currentPage: number
  totalPages: number
  baseUrl: string
  searchParams?: { [key: string]: string | string[] | undefined }
  /** Accessible labels for the previous / next buttons. */
  prevLabel?: string
  nextLabel?: string
}

type PageItem = number | "ellipsis"

function buildPageUrl(
  baseUrl: string,
  page: number,
  searchParams?: { [key: string]: string | string[] | undefined }
) {
  const params = new URLSearchParams()

  if (searchParams) {
    Object.entries(searchParams).forEach(([key, value]) => {
      if (key === "page") return // The page is set below
      if (Array.isArray(value)) {
        value.forEach(v => params.append(key, v))
      } else if (value !== undefined) {
        params.set(key, value)
      }
    })
  }

  if (page > 1) {
    params.set("page", page.toString())
  }

  const query = params.toString()

  return query ? `${baseUrl}?${query}` : baseUrl
}

/**
 * Returns the items to render: always the first and last page, plus the current page and its
 * neighbours. A gap of exactly one page is filled with that page (instead of an ellipsis);
 * larger gaps become an ellipsis.
 * Example (current 6 of 12): 1 … 5 6 7 … 12
 */
function getPageItems(current: number, total: number): PageItem[] {
  const pages = [...new Set([1, current - 1, current, current + 1, total])]
    .filter(p => p >= 1 && p <= total)
    .sort((a, b) => a - b)

  const items: PageItem[] = []

  pages.forEach((page, index) => {
    const previous = pages[index - 1]

    if (previous !== undefined) {
      if (page - previous === 2) items.push(previous + 1)
      else if (page - previous > 2) items.push("ellipsis")
    }

    items.push(page)
  })

  return items
}

const itemBase = cn(
  "flex size-9 items-center justify-center rounded-xl border text-sm font-semibold",
  "transition-colors duration-200",
  "focus-visible:outline-none focus-visible:ring-2",
  "focus-visible:ring-accent-500 focus-visible:ring-offset-2",
  "dark:focus-visible:ring-offset-black"
)

const itemIdle = cn(
  "border-gray-200 bg-white text-gray-700 active:scale-95",
  "hover:border-gray-300 hover:bg-gray-50",
  "dark:border-gray-800 dark:bg-gray-900 dark:text-gray-200",
  "dark:hover:border-gray-700 dark:hover:bg-gray-800"
)

const itemActive = cn(
  "cursor-default border-accent-600 bg-accent-600 text-white shadow-sm",
  "dark:border-accent-500 dark:bg-accent-500"
)

const itemDisabled = "pointer-events-none cursor-not-allowed opacity-40"

const PaginationControls: React.FC<PaginationControlsProps> = ({
  currentPage,
  totalPages,
  baseUrl,
  searchParams,
  prevLabel = "Previous page",
  nextLabel = "Next page",
}) => {
  if (totalPages <= 1) return null

  const isFirst = currentPage === 1
  const isLast = currentPage === totalPages
  const items = getPageItems(currentPage, totalPages)

  return (
    // Page numbers always read left-to-right, so the prev/next chevrons keep their sides
    <nav
      aria-label="Pagination"
      dir="ltr"
      className="mt-10 flex items-center justify-center gap-1.5"
    >
      {/* Prev */}
      <Link
        href={buildPageUrl(baseUrl, Math.max(1, currentPage - 1), searchParams)}
        rel="prev"
        className={cn(itemBase, itemIdle, isFirst && itemDisabled)}
        aria-label={prevLabel}
        aria-disabled={isFirst}
        tabIndex={isFirst ? -1 : undefined}
      >
        <FaChevronLeft className="size-3" aria-hidden />
      </Link>

      {items.map((item, index) =>
        item === "ellipsis" ? (
          <span
            key={`ellipsis-${index}`}
            className="select-none px-1 text-gray-400 dark:text-gray-500"
            aria-hidden="true"
          >
            ···
          </span>
        ) : item === currentPage ? (
          <span key={item} className={cn(itemBase, itemActive)} aria-current="page">
            {item}
          </span>
        ) : (
          <Link
            key={item}
            href={buildPageUrl(baseUrl, item, searchParams)}
            className={cn(itemBase, itemIdle)}
            aria-label={`Page ${item}`}
          >
            {item}
          </Link>
        )
      )}

      {/* Next */}
      <Link
        href={buildPageUrl(baseUrl, Math.min(totalPages, currentPage + 1), searchParams)}
        rel="next"
        className={cn(itemBase, itemIdle, isLast && itemDisabled)}
        aria-label={nextLabel}
        aria-disabled={isLast}
        tabIndex={isLast ? -1 : undefined}
      >
        <FaChevronRight className="size-3" aria-hidden />
      </Link>
    </nav>
  )
}

export default PaginationControls
