"use client"

import { useTranslation } from "@/hooks/useTranslation"

/** Additional context about the skills and working approach represented in the experience list. */
export default function WorkPageDetails() {
  const t = useTranslation()

  return (
    <section className="mx-auto mt-12 max-w-4xl px-4">
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{t.work.detailsTitle}</h2>
      <p className="mt-4 leading-8 text-gray-600 dark:text-gray-400">{t.work.detailsSkills}</p>
      <p className="mt-4 leading-8 text-gray-600 dark:text-gray-400">{t.work.detailsApproach}</p>
    </section>
  )
}
