"use client"

import { useEffect, useRef, useState } from "react"

import { useTranslation } from "@/hooks/useTranslation"
import { cn } from "@/lib/utils"

/**
 * A single heading of the article.
 */
interface TocItem {
  id: string
  text: string
  level: number
}

/**
 * Table of contents generated from the headings of the <article>.
 * Collapsed: a column of small lines on the inline-start edge of the screen.
 * Expanded: a floating panel. Hidden below the `lg` breakpoint.
 * Uses logical utilities (start-*, text-start) so it works in both RTL and LTR.
 */
export default function TableOfContents() {
  const [headings, setHeadings] = useState<TocItem[]>([])
  const [isExpanded, setIsExpanded] = useState(false)
  const [activeId, setActiveId] = useState<string>("")
  const buttonRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const t = useTranslation()

  // Collect headings
  useEffect(() => {
    const article = document.querySelector("article")
    if (!article) return

    const headingElements = article.querySelectorAll("h1, h2, h3, h4, h5, h6")
    const tocItems: TocItem[] = []

    headingElements.forEach((heading, index) => {
      // Skip headings inside a <section> (e.g. "Other posts that might interest you")
      if (heading.closest("section")) return

      if (!heading.id) {
        heading.id = `heading-${index}`
      }

      tocItems.push({
        id: heading.id,
        text: heading.textContent || "",
        level: parseInt(heading.tagName.substring(1)),
      })
    })

    setHeadings(tocItems)
  }, [])

  // Track the active heading while scrolling
  useEffect(() => {
    if (headings.length === 0) return

    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id)
          }
        })
      },
      { rootMargin: "-20% 0px -35% 0px", threshold: 0 }
    )

    headings.forEach(({ id }) => {
      const element = document.getElementById(id)
      if (element) observer.observe(element)
    })

    return () => observer.disconnect()
  }, [headings])

  // Close on outside click or Escape
  useEffect(() => {
    if (!isExpanded) return

    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node

      if (!buttonRef.current?.contains(target) && !panelRef.current?.contains(target)) {
        setIsExpanded(false)
      }
    }

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsExpanded(false)
    }

    document.addEventListener("mousedown", handleClickOutside)
    document.addEventListener("keydown", handleEscape)

    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
      document.removeEventListener("keydown", handleEscape)
    }
  }, [isExpanded])

  const scrollToHeading = (id: string) => {
    const element = document.getElementById(id)
    if (!element) return

    const offset = 80
    const top = element.getBoundingClientRect().top + window.scrollY - offset

    window.scrollTo({ top, behavior: "smooth" })
    setIsExpanded(false)
  }

  if (headings.length === 0) return null

  // Smallest heading level is the baseline
  const minLevel = Math.min(...headings.map(h => h.level))

  // Width of the collapsed line, by nesting depth
  const getLineWidthClass = (level: number) => {
    const relativeLevel = level - minLevel
    if (relativeLevel === 0) return "w-5"
    if (relativeLevel === 1) return "w-3.5"
    return "w-2.5"
  }

  return (
    <>
      {/* Collapsed: lines always visible on the inline-start edge */}
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setIsExpanded(prev => !prev)}
        aria-label="Toggle table of contents"
        aria-expanded={isExpanded}
        aria-controls="article-toc-panel"
        className={cn(
          "fixed inset-s-5 top-1/2 z-50 hidden -translate-y-1/2 cursor-pointer rounded-xl px-2.5 py-3 lg:block",
          "transition-colors duration-200 hover:bg-gray-100 dark:hover:bg-gray-800/70",
          isExpanded && "bg-gray-100 dark:bg-gray-800/70"
        )}
      >
        <div className="flex flex-col items-start gap-3">
          {headings.map(heading => {
            const isActive = heading.id === activeId

            return (
              <span
                key={heading.id}
                className={cn(
                  "h-0.5 rounded-full transition-all duration-200",
                  getLineWidthClass(heading.level),
                  isActive ? "bg-accent-500" : "bg-gray-300 dark:bg-gray-600"
                )}
              />
            )
          })}
        </div>
      </button>

      {/* Expanded panel */}
      {isExpanded && (
        <div
          id="article-toc-panel"
          ref={panelRef}
          className={cn(
            "custom-scrollbar fixed inset-s-16 top-1/2 z-50 hidden max-h-[75vh] w-64 -translate-y-1/2 overflow-y-auto lg:block",
            "rounded-2xl border border-gray-200 bg-white/95 p-5 shadow-xl backdrop-blur",
            "dark:border-gray-800 dark:bg-gray-900/95"
          )}
        >
          <h2 className="mb-4 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
            {t.post.contents}
          </h2>

          <nav className="flex flex-col">
            {headings.map(heading => {
              const isActive = heading.id === activeId
              const depth = heading.level - minLevel

              return (
                <button
                  key={heading.id}
                  type="button"
                  onClick={() => scrollToHeading(heading.id)}
                  style={{ paddingInlineStart: `${0.75 + depth * 0.75}rem` }}
                  className={cn(
                    "w-full cursor-pointer border-s-2 py-1.5 pe-2 text-start text-sm leading-6 transition-colors",
                    isActive
                      ? "border-accent-500 font-medium text-gray-900 dark:text-white"
                      : "border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-900 dark:text-gray-400 dark:hover:border-gray-600 dark:hover:text-gray-100"
                  )}
                >
                  {heading.text}
                </button>
              )
            })}
          </nav>
        </div>
      )}
    </>
  )
}
