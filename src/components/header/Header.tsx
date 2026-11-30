"use client"

import { AnimatePresence, motion } from "framer-motion"
import { usePathname } from "next/navigation"
import { useEffect, useRef, useState } from "react"

import Breadcrumbs from "@/components/header/Breadcrumbs"
import MobileMenu from "@/components/header/MobileMenu"
import MobileMenuToggle from "@/components/header/MobileMenuToggle"
import NavigationMenu from "@/components/header/NavigationMenu"
import { ScrollProgress } from "@/components/header/ScrollProgress"
import ThemeToggleButton from "@/components/header/ThemeToggleButton"
import { cn } from "@/lib/utils"
import { usePageHeader } from "@/providers/PageHeaderProvider"

import LanguagePopup from "./LanguagePopup"
import LanguageToggleButton from "./LanguageToggleButton"

// Root path segments whose /<root>/<slug> pages get the mobile header title flip.
const DETAIL_PAGE_ROOTS = ["blog", "about", "projects", "work"]
const DETAIL_PAGE_REGEX = new RegExp(`^/(${DETAIL_PAGE_ROOTS.join("|")})/[^/]+$`)

// Tailwind's `md` breakpoint - the flip is a mobile-only affordance.
const MOBILE_MEDIA_QUERY = "(max-width: 767px)"

// Below this scroll distance (px) the flip is always forced back to breadcrumbs.
const SCROLL_FLIP_HIDE_THRESHOLD_PX = 24

// The flip is only allowed to trigger past this larger scroll distance (px). Kept well
// above the hide threshold so the small rebound iOS produces when a pull-to-refresh
// bounce springs back near the top can't be misread as a genuine scroll-down gesture.
const SCROLL_FLIP_SHOW_THRESHOLD_PX = 80

const FLIP_TRANSITION = { duration: 0.35, ease: [0.22, 1, 0.36, 1] as const }

/**
 * Header: sticky top bar with logo/breadcrumbs, desktop navigation and the
 * language / theme / mobile-menu controls.
 */
export default function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)
  const [isMobile, setIsMobile] = useState(false)
  const lastScrollYRef = useRef(0)
  const pathname = usePathname()
  const { headerInfo } = usePageHeader()

  // Scroll progress bar only on blog post pages (e.g. /blog/my-post), not on /blog/tag/<tag>.
  const isBlogPost = /^\/blog\/[^/]+$/.test(pathname)
  // Detail pages (blog post, project, work item) get the mobile header title flip.
  // Excludes list/tag pages like /blog/tag/<tag>.
  const isDetailPage = DETAIL_PAGE_REGEX.test(pathname)

  useEffect(() => {
    const mediaQuery = window.matchMedia(MOBILE_MEDIA_QUERY)
    setIsMobile(mediaQuery.matches)

    const handleChange = (e: MediaQueryListEvent) => setIsMobile(e.matches)
    mediaQuery.addEventListener("change", handleChange)
    return () => mediaQuery.removeEventListener("change", handleChange)
  }, [])

  // On mobile, detail pages flip the breadcrumbs over to reveal the page title once the
  // reader scrolls down, and flip back when scrolling up.
  useEffect(() => {
    if (!isDetailPage || !headerInfo) {
      setIsScrolled(false)
      return
    }

    lastScrollYRef.current = window.scrollY

    const handleScroll = () => {
      const currentScrollY = window.scrollY
      const previousScrollY = lastScrollYRef.current

      if (currentScrollY <= SCROLL_FLIP_HIDE_THRESHOLD_PX) {
        setIsScrolled(false)
      } else if (
        currentScrollY > previousScrollY &&
        currentScrollY > SCROLL_FLIP_SHOW_THRESHOLD_PX
      ) {
        setIsScrolled(true)
      } else if (currentScrollY < previousScrollY) {
        setIsScrolled(false)
      }

      lastScrollYRef.current = currentScrollY
    }

    window.addEventListener("scroll", handleScroll, { passive: true })
    return () => window.removeEventListener("scroll", handleScroll)
  }, [isDetailPage, headerInfo])

  const showTitleBlock = isDetailPage && isMobile && isScrolled && headerInfo !== null

  return (
    <>
      <header
        id="headerPortfolio"
        className={cn(
          "sticky top-0 z-50 w-full",
          "text-black dark:text-white",
          "bg-zinc-50/80 dark:bg-zinc-950/80",
          "border-b border-gray-200 dark:border-gray-800/80",
          "backdrop-blur-md backdrop-saturate-150"
        )}
      >
        <div
          className={cn(
            "mx-auto flex w-full max-w-4xl items-center justify-between gap-4 px-5 py-3 md:py-4"
          )}
        >
          {/* Start side: logo / breadcrumbs. On mobile, detail pages flip this over to the
              page title once the reader scrolls down. */}
          <div className="min-w-0 flex-1 md:flex-initial" style={{ perspective: 1000 }}>
            <AnimatePresence mode="wait" initial={false}>
              {showTitleBlock && headerInfo ? (
                <motion.div
                  key="title-block"
                  initial={{ rotateX: -90, opacity: 0 }}
                  animate={{ rotateX: 0, opacity: 1 }}
                  exit={{ rotateX: 90, opacity: 0 }}
                  transition={FLIP_TRANSITION}
                  style={{ transformOrigin: "top" }}
                >
                  <div className="min-w-0">
                    <p className="line-clamp-2 text-sm font-semibold leading-snug">
                      {headerInfo.title}
                    </p>
                    <p className="truncate text-xs text-gray-500 dark:text-gray-400">
                      {headerInfo.subtitle}
                    </p>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="breadcrumbs"
                  initial={{ rotateX: -90, opacity: 0 }}
                  animate={{ rotateX: 0, opacity: 1 }}
                  exit={{ rotateX: 90, opacity: 0 }}
                  transition={FLIP_TRANSITION}
                  style={{ transformOrigin: "top" }}
                >
                  <Breadcrumbs />
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Center: segmented navigation (desktop only) */}
          <NavigationMenu />

          {/* End side: language + theme + mobile menu toggle */}
          <div className="flex items-center gap-2">
            <LanguageToggleButton />
            <ThemeToggleButton />
            <MobileMenuToggle
              isOpen={mobileMenuOpen}
              onToggleAction={() => setMobileMenuOpen(!mobileMenuOpen)}
            />
          </div>
        </div>

        {/* Mobile menu */}
        <MobileMenu isOpen={mobileMenuOpen} setIsOpenAction={setMobileMenuOpen} />

        {/* Reading progress for blog posts: always on desktop, on mobile only after the
            reader starts scrolling (together with the title flip). */}
        {isBlogPost && (
          <div className={cn("md:block", isScrolled ? "block" : "hidden")}>
            <ScrollProgress />
          </div>
        )}
      </header>
      <LanguagePopup />
    </>
  )
}
