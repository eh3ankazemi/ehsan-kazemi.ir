"use client"

import { motion } from "framer-motion"

import { factIconMap } from "@/data/content"
import { useTranslation } from "@/hooks/useTranslation"
import { cn } from "@/lib/utils"

import { fadeUpVariants } from "./animations"

export default function QuickFacts() {
  const t = useTranslation()

  const allFacts = Object.entries(t.homeIntro.facts)
    .filter(([, value]) => value && value.trim() !== "")
    .map(([category, value]) => {
      const categoryKey = category as keyof typeof factIconMap
      return { icon: factIconMap[categoryKey], label: value }
    })

  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      variants={fadeUpVariants}
      viewport={{ once: true, margin: "-50px" }}
      className="text-center"
    >
      <h2 className="mb-6 text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl rtl:tracking-normal">
        {t.homeIntro.fanFact}
      </h2>

      <div className="mx-auto flex max-w-4xl flex-wrap justify-center gap-2.5 px-2 sm:gap-3">
        {allFacts.map((fact, i) => {
          const Icon = fact.icon

          return (
            <motion.div
              key={fact.label}
              initial={{ opacity: 0, y: 8 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.05, ease: "easeOut" }}
              className={cn(
                "flex cursor-default items-center gap-2 rounded-full border px-3.5 py-1.5 sm:px-4 sm:py-2",
                "border-slate-200 bg-white/80 text-xs font-medium text-slate-700 sm:text-sm",
                "dark:border-white/10 dark:bg-slate-900/60 dark:text-slate-200",
                "transition-colors duration-200 hover:border-accent-400 dark:hover:border-accent-500"
              )}
            >
              {Icon && (
                <Icon className="shrink-0 text-sm text-accent-600 dark:text-accent-400 sm:text-base" />
              )}
              <span>{fact.label}</span>
            </motion.div>
          )
        })}
      </div>
    </motion.div>
  )
}
