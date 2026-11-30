"use client"

import { motion } from "framer-motion"

import ViewAllHeader from "@/components/ViewAllHeader"
import WorkItem from "@/components/works/WorkItem"
import { homeIntroConfig } from "@/data/content"
import { useTranslation } from "@/hooks/useTranslation"
import { useLanguage } from "@/providers/LanguageProvider"

import { fadeUpVariants, staggerContainerVariants, staggerItemVariants } from "./animations"
import type { WorkItemProps } from "@/lib/types"

interface WorkPreviewProps {
  work: WorkItemProps[]
}

/** Current jobs ("Present") first, then by end date (newest first), then by company name. */
function sortWork(items: WorkItemProps[]): WorkItemProps[] {
  return items.slice().sort((a, b) => {
    const aIsPresent = a.end === "Present"
    const bIsPresent = b.end === "Present"

    if (aIsPresent && !bIsPresent) return -1
    if (!aIsPresent && bIsPresent) return 1
    if (aIsPresent && bIsPresent) return a.company.localeCompare(b.company)

    const endDiff = new Date(b.end).getTime() - new Date(a.end).getTime()
    if (endDiff !== 0) return endDiff

    return a.company.localeCompare(b.company)
  })
}

export default function WorkPreview({ work }: WorkPreviewProps) {
  const t = useTranslation()
  const { loaded } = useLanguage()
  const status = loaded ? "active" : "hidden"
  const items = sortWork(work).slice(0, homeIntroConfig.workItemsToShow)

  return (
    <motion.div
      initial={status}
      whileInView="visible"
      variants={fadeUpVariants}
      viewport={{ once: true, margin: "-100px" }}
      className="mt-20"
    >
      <ViewAllHeader title={t.work.experience} pageUrl="/work" itemCount={work.length} />

      <motion.div
        initial={status}
        whileInView="visible"
        variants={staggerContainerVariants}
        viewport={{ once: true, margin: "-50px" }}
        className="grid gap-4"
      >
        {items.map((job, i) => (
          <motion.div key={`${job.company}-${i}`} variants={staggerItemVariants}>
            <WorkItem {...job} />
          </motion.div>
        ))}
      </motion.div>
    </motion.div>
  )
}
