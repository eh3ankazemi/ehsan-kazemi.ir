"use client"

import { useTranslation } from "@/hooks/useTranslation"

export default function Rights() {
  const t = useTranslation()

  return (
    <p className="mb-4 text-xs leading-6 text-gray-500 dark:text-gray-400 sm:text-sm">
      © {new Date().getFullYear()} {t.footer}
    </p>
  )
}
