"use client"

import { AnimatePresence, motion } from "framer-motion"
import { useTheme } from "next-themes"
import React, { useEffect, useRef, useState } from "react"
import { FaChevronDown } from "react-icons/fa"
import { FaMoon, FaSun } from "react-icons/fa6"

import ThemeColorMenu from "@/components/header/ThemeColorMenu"
import { cn } from "@/lib/utils"
import { getRevealOrigin, runViewTransitionReveal } from "@/lib/viewTransition"
import { useAccentTheme } from "@/providers/AccentThemeProvider"
import type { Theme } from "@/lib/types"

const LONG_PRESS_DURATION_MS = 500
const LONG_PRESS_MOVE_THRESHOLD_PX = 10

/**
 * Button that toggles between light and dark mode.
 * Right-click (or long-press on touch) opens the accent-color menu; a small caret gives
 * keyboard / click users the same menu.
 */
export default function ThemeToggleButton() {
  const [mounted, setMounted] = useState(false)
  const [isColorMenuOpen, setIsColorMenuOpen] = useState(false)
  const { resolvedTheme, setTheme } = useTheme()
  const { theme: accentTheme, setTheme: setAccentTheme } = useAccentTheme()

  const containerRef = useRef<HTMLDivElement>(null)
  const longPressTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const longPressFiredRef = useRef(false)
  const suppressNextClickRef = useRef(false)
  const touchStartRef = useRef<{ x: number; y: number } | null>(null)

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsColorMenuOpen(false)
      }
    }

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsColorMenuOpen(false)
    }

    document.addEventListener("mousedown", handleClickOutside)
    document.addEventListener("keydown", handleEscape)

    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
      document.removeEventListener("keydown", handleEscape)
    }
  }, [])

  // Clear a pending long-press timer if the component unmounts
  useEffect(() => {
    return () => {
      if (longPressTimeoutRef.current) clearTimeout(longPressTimeoutRef.current)
    }
  }, [])

  if (!mounted) {
    return (
      <div
        className={cn(
          "h-11 w-11 animate-pulse rounded-xl",
          "border border-gray-200 bg-gray-100 dark:border-gray-800 dark:bg-gray-900"
        )}
      />
    )
  }

  /** Toggles light/dark with a circular reveal; closes the color menu once the reveal finishes. */
  const handleToggle = (event: React.MouseEvent<HTMLButtonElement>) => {
    if (suppressNextClickRef.current) {
      suppressNextClickRef.current = false
      return
    }

    const nextTheme = resolvedTheme === "dark" ? "light" : "dark"
    const wasColorMenuOpen = isColorMenuOpen
    const { x, y } = getRevealOrigin(event)

    runViewTransitionReveal(x, y, () => setTheme(nextTheme)).then(() => {
      if (wasColorMenuOpen) setIsColorMenuOpen(false)
    })
  }

  /** Applies the chosen accent color immediately and closes the menu. */
  const handleColorSelect = (theme: Theme) => {
    setIsColorMenuOpen(false)
    setAccentTheme(theme)
  }

  /** Opens the accent menu on right-click instead of the native context menu. */
  const handleContextMenu = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault()
    setIsColorMenuOpen(true)
  }

  const clearLongPressTimer = () => {
    if (longPressTimeoutRef.current) {
      clearTimeout(longPressTimeoutRef.current)
      longPressTimeoutRef.current = null
    }
  }

  /** Starts tracking a touch and schedules the long-press that opens the color menu. */
  const handleTouchStart = (event: React.TouchEvent<HTMLButtonElement>) => {
    const touch = event.touches[0]
    touchStartRef.current = { x: touch.clientX, y: touch.clientY }
    longPressFiredRef.current = false

    longPressTimeoutRef.current = setTimeout(() => {
      longPressFiredRef.current = true
      setIsColorMenuOpen(true)
      navigator.vibrate?.(10)
    }, LONG_PRESS_DURATION_MS)
  }

  /** Cancels the long-press if the finger moves too far (a scroll, not a hold). */
  const handleTouchMove = (event: React.TouchEvent<HTMLButtonElement>) => {
    if (!touchStartRef.current) return

    const touch = event.touches[0]
    const distance = Math.hypot(
      touch.clientX - touchStartRef.current.x,
      touch.clientY - touchStartRef.current.y
    )

    if (distance > LONG_PRESS_MOVE_THRESHOLD_PX) clearLongPressTimer()
  }

  /** Ends the touch; if a long-press fired, the trailing click is ignored. */
  const handleTouchEnd = () => {
    clearLongPressTimer()

    if (longPressFiredRef.current) {
      suppressNextClickRef.current = true
      longPressFiredRef.current = false
    }

    touchStartRef.current = null
  }

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={handleToggle}
        onContextMenu={handleContextMenu}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={handleTouchEnd}
        aria-label={`Switch to ${resolvedTheme === "dark" ? "light" : "dark"} mode. Right-click or long-press to change accent color.`}
        className={cn(
          "relative flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl",
          "border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900",
          "transition-colors duration-200 hover:bg-gray-100 dark:hover:bg-gray-800",
          "active:scale-95",
          "focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500",
          "focus-visible:ring-offset-2 dark:focus-visible:ring-offset-black"
        )}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={resolvedTheme}
            initial={{ rotate: -90, opacity: 0, scale: 0.6 }}
            animate={{ rotate: 0, opacity: 1, scale: 1 }}
            exit={{ rotate: 90, opacity: 0, scale: 0.6 }}
            transition={{ type: "spring", stiffness: 500, damping: 25, mass: 0.5 }}
            className="pointer-events-none absolute"
          >
            {resolvedTheme === "dark" ? (
              <FaSun className="h-5 w-5 text-amber-400" aria-hidden />
            ) : (
              <FaMoon className="h-5 w-5 text-gray-600" aria-hidden />
            )}
          </motion.span>
        </AnimatePresence>
      </button>

      {/* Caret: keyboard / click equivalent of right-click and long-press */}
      <button
        type="button"
        onClick={() => setIsColorMenuOpen(prev => !prev)}
        aria-label="Choose accent color"
        aria-haspopup="menu"
        aria-expanded={isColorMenuOpen}
        className={cn(
          "absolute -bottom-1 -right-1 flex h-4 w-4 cursor-pointer items-center justify-center rounded-full",
          "border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-900",
          "transition-all duration-200 hover:scale-125 hover:border-accent-500 active:scale-90",
          "focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500"
        )}
      >
        <motion.span
          animate={{ rotate: isColorMenuOpen ? -180 : 0 }}
          transition={{ duration: 0.2 }}
          className="flex"
        >
          <FaChevronDown className="h-1.5 w-1.5 text-gray-500 dark:text-gray-400" aria-hidden />
        </motion.span>
      </button>

      <ThemeColorMenu
        isOpen={isColorMenuOpen}
        activeTheme={accentTheme}
        onSelect={handleColorSelect}
      />
    </div>
  )
}
