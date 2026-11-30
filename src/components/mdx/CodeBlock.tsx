"use client"

import { AnimatePresence, motion } from "framer-motion"
import React, { useEffect, useRef, useState } from "react"
import { FiCheck, FiClipboard } from "react-icons/fi"

import { useTranslation } from "@/hooks/useTranslation"
import { cn } from "@/lib/utils"

type CodeBlockProps = {
  className?: string
  children: React.ReactNode
}

/**
 * Wraps a fenced code block rendered by MDX: language label, copy button and a horizontally
 * scrollable body. Always laid out left-to-right, even inside Persian (RTL) articles.
 * @param className - Class of the code element; used to detect the language (`language-xxx`).
 * @param children - The code itself.
 */
export function CodeBlock({ className = "", children }: CodeBlockProps) {
  const t = useTranslation()
  const [copied, setCopied] = useState(false)
  const codeRef = useRef<HTMLElement>(null)
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const langPart = className.split(" ").find(cls => cls.startsWith("language-"))
  const language = langPart ? langPart.replace("language-", "") : "text"

  const copyLabel = t.isRTL ? "کپی" : "Copy"
  const copiedLabel = t.isRTL ? "کپی شد" : "Copied!"

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current)
    }
  }, [])

  const handleCopy = async () => {
    const code = codeRef.current?.textContent ?? ""

    try {
      await navigator.clipboard.writeText(code)
    } catch {
      // Clipboard unavailable (insecure context / permission denied): do not show "copied"
      return
    }

    setCopied(true)

    if (timeoutRef.current) clearTimeout(timeoutRef.current)
    timeoutRef.current = setTimeout(() => setCopied(false), 2500)
  }

  return (
    <div
      dir="ltr"
      className={cn(
        "w-full max-w-full overflow-hidden rounded-xl text-sm",
        "border border-gray-800 bg-[#0d1117] shadow-md"
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-white/10 bg-white/5 px-4 py-2">
        <span className="font-mono text-xs font-semibold uppercase tracking-wider text-gray-400">
          {language}
        </span>

        <button
          type="button"
          onClick={handleCopy}
          aria-label={copied ? "Copied to clipboard" : "Copy code to clipboard"}
          className={cn(
            "flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium",
            "transition-colors duration-200 active:scale-95",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500",
            copied
              ? "bg-accent-400/10 text-accent-400"
              : "text-gray-400 hover:bg-white/10 hover:text-white"
          )}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={copied ? "check" : "clipboard"}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.15 }}
              className="flex items-center gap-1.5"
            >
              {copied ? (
                <FiCheck className="h-3.5 w-3.5" aria-hidden />
              ) : (
                <FiClipboard className="h-3.5 w-3.5" aria-hidden />
              )}
              <span>{copied ? copiedLabel : copyLabel}</span>
            </motion.span>
          </AnimatePresence>
        </button>
      </div>

      {/* Scrollable code */}
      <div className="custom-scrollbar w-full overflow-x-auto">
        <pre className="min-w-full whitespace-pre p-0">
          <code ref={codeRef} className={`${className} block`}>
            {children}
          </code>
        </pre>
      </div>
    </div>
  )
}
