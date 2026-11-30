"use client"

import { useTranslation } from "@/hooks/useTranslation"

interface Localized {
  fa: string
  en: string
}

/**
 * Title + short description for list pages (work, projects, …).
 * Server pages cannot read the active language, so both versions are passed in and this
 * client component picks the right one.
 */
export default function PageIntro({
  title,
  description,
}: {
  title: Localized
  description?: Localized
}) {
  const t = useTranslation()
  const lang = t.isRTL ? "fa" : "en"

  return (
    <header className="mx-auto mb-8 max-w-4xl px-4">
      <div className="flex items-center gap-3">
        <span aria-hidden className="h-8 w-1 shrink-0 rounded-full bg-accent-500" />
        <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white sm:text-4xl rtl:tracking-normal">
          {title[lang]}
        </h1>
      </div>

      {description && (
        <p className="mt-3 max-w-2xl text-base leading-8 text-gray-600 dark:text-gray-400">
          {description[lang]}
        </p>
      )}
    </header>
  )
}
