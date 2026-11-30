"use client"

import { AnimatePresence, motion } from "framer-motion"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useRef } from "react"

import { useTranslation } from "@/hooks/useTranslation"
import { cn } from "@/lib/utils"

/**
 * Collapsible navigation menu for mobile devices.
 */
export default function MobileMenu({
  isOpen,
  setIsOpenAction,
}: {
  isOpen: boolean
  setIsOpenAction: (v: boolean) => void
}) {
  const t = useTranslation()
  const pathname = usePathname()
  const menuRef = useRef<HTMLElement | null>(null)

  const navItems = [
    { name: t.navigation.home, path: "/" },
    { name: t.navigation.about, path: "/about" },
    { name: t.navigation.work, path: "/work" },
    { name: t.navigation.projects, path: "/projects" },
    { name: t.navigation.blog, path: "/blog" },
  ]

  // Items slide in from the inline-start side
  const slideFrom = t.isRTL ? 20 : -20

  useEffect(() => {
    if (!isOpen) return

    const previousOverflow = document.body.style.overflow

    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpenAction(false)
      }
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpenAction(false)
    }

    document.addEventListener("mousedown", handleClickOutside)
    document.addEventListener("keydown", handleKeyDown)
    document.body.style.overflow = "hidden"

    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
      document.removeEventListener("keydown", handleKeyDown)
      document.body.style.overflow = previousOverflow
    }
  }, [isOpen, setIsOpenAction])

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.nav
          ref={menuRef}
          id="mobile-navigation"
          aria-label="Primary navigation"
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.2, ease: "easeInOut" }}
          className="overflow-hidden border-t border-gray-200 bg-zinc-50/95 backdrop-blur-md dark:border-gray-800 dark:bg-zinc-950/95 md:hidden"
        >
          <motion.ul
            className="flex flex-col gap-1.5 px-4 py-4"
            initial="closed"
            animate="open"
            exit="closed"
            variants={{
              open: { transition: { staggerChildren: 0.05, delayChildren: 0.08 } },
              closed: { transition: { staggerChildren: 0.03, staggerDirection: -1 } },
            }}
          >
            {navItems.map(({ name, path }, idx) => {
              const isActive =
                path === "/"
                  ? pathname === "/"
                  : pathname === path || pathname.startsWith(`${path}/`)

              return (
                <motion.li
                  key={path}
                  variants={{
                    open: {
                      opacity: 1,
                      x: 0,
                      transition: { type: "spring", stiffness: 300, damping: 24 },
                    },
                    closed: { opacity: 0, x: slideFrom },
                  }}
                >
                  <Link
                    href={path}
                    aria-current={isActive ? "page" : undefined}
                    onClick={() => setIsOpenAction(false)}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-xl border px-4 py-3.5 text-base font-medium",
                      "transition-colors duration-200 active:scale-[0.99]",
                      isActive
                        ? "border-accent-500/40 bg-accent-500/10 text-accent-700 dark:text-accent-300"
                        : "border-transparent text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-800/60"
                    )}
                  >
                    <span
                      className={cn(
                        "select-none font-mono text-xs",
                        isActive
                          ? "text-accent-600 dark:text-accent-400"
                          : "text-gray-400 dark:text-gray-500"
                      )}
                    >
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    {name}
                  </Link>
                </motion.li>
              )
            })}
          </motion.ul>
        </motion.nav>
      )}
    </AnimatePresence>
  )
}
