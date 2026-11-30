"use client"

import { motion } from "framer-motion"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useMemo } from "react"

import { useTranslation } from "@/hooks/useTranslation"
import { cn } from "@/lib/utils"

const isPathActive = (pathname: string, path: string) =>
  path === "/" ? pathname === "/" : pathname === path || pathname.startsWith(`${path}/`)

/**
 * Horizontal segmented navigation for desktop.
 * The active "pill" is a shared-layout element (layoutId), so it glides between items of any
 * width and in any text direction without manual offset math.
 */
export default function NavigationMenu() {
  const t = useTranslation()
  const pathname = usePathname()

  const navItems = useMemo(
    () => [
      { name: t.navigation.home, path: "/" },
      { name: t.navigation.about, path: "/about" },
      { name: t.navigation.work, path: "/work" },
      { name: t.navigation.projects, path: "/projects" },
      { name: t.navigation.blog, path: "/blog" },
    ],
    [t]
  )

  return (
    <nav
      aria-label="Primary navigation"
      className="absolute left-1/2 top-1/2 hidden -translate-x-1/2 -translate-y-1/2 md:block"
    >
      <ul
        className={cn(
          "flex items-center gap-1 rounded-full p-1",
          "border border-gray-200 bg-white/80 shadow-sm backdrop-blur-sm",
          "dark:border-gray-800 dark:bg-zinc-900/80"
        )}
      >
        {navItems.map(({ name, path }) => {
          const isActive = isPathActive(pathname, path)

          return (
            <li key={path}>
              <Link
                href={path}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "relative block select-none whitespace-nowrap rounded-full px-4 py-1.5 text-[15px] font-medium",
                  "transition-colors duration-200",
                  "focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500",
                  isActive
                    ? "font-semibold text-accent-700 dark:text-accent-300"
                    : "text-gray-600 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-800/60 dark:hover:text-white"
                )}
              >
                {isActive && (
                  <motion.span
                    layoutId="desktop-nav-pill"
                    aria-hidden
                    className="absolute inset-0 rounded-full bg-accent-500/10 ring-1 ring-inset ring-accent-500/40"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  />
                )}
                <span className="relative z-10">{name}</span>
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
