"use client"

import { motion } from "framer-motion"

import ProjectTile from "@/components/projects/ProjectTile"
import ViewAllHeader from "@/components/ViewAllHeader"
import { homeIntroConfig } from "@/data/content"
import { useTranslation } from "@/hooks/useTranslation"
import { useLanguage } from "@/providers/LanguageProvider"

import { fadeUpVariants, staggerContainerVariants, staggerItemVariants } from "./animations"
import type { ProjectProps } from "@/lib/types"

interface ProjectsPreviewProps {
  projects: ProjectProps[]
}

/** Ongoing projects ("Present") first, then by end date (newest first), then by title. */
function sortProjects(items: ProjectProps[]): ProjectProps[] {
  return items.slice().sort((a, b) => {
    const aIsPresent = a.endDate === "Present"
    const bIsPresent = b.endDate === "Present"

    if (aIsPresent && !bIsPresent) return -1
    if (!aIsPresent && bIsPresent) return 1
    if (aIsPresent && bIsPresent) return a.title.localeCompare(b.title)

    const endDiff = new Date(b.endDate).getTime() - new Date(a.endDate).getTime()
    if (endDiff !== 0) return endDiff

    return a.title.localeCompare(b.title)
  })
}

export default function ProjectsPreview({ projects }: ProjectsPreviewProps) {
  const t = useTranslation()
  const { loaded } = useLanguage()
  const status = loaded ? "active" : "hidden"
  const items = sortProjects(projects).slice(0, homeIntroConfig.projectsToShow)

  return (
    <motion.div
      initial={status}
      whileInView="visible"
      variants={fadeUpVariants}
      viewport={{ once: true, margin: "-100px" }}
      className="mt-20"
    >
      <ViewAllHeader
        title={t.home.recentProjects}
        pageUrl="/projects"
        itemCount={projects.length}
      />

      <motion.div
        initial={status}
        whileInView="visible"
        variants={staggerContainerVariants}
        viewport={{ once: true, margin: "-50px" }}
        className="grid grid-cols-1 gap-5 sm:grid-cols-2"
      >
        {items.map((proj, index) => (
          <motion.div key={proj.slug} variants={staggerItemVariants} className="h-full">
            <ProjectTile {...proj} priority={index === 0} />
          </motion.div>
        ))}
      </motion.div>
    </motion.div>
  )
}
