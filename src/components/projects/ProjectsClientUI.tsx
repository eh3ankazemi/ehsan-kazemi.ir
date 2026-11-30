import { AnimatePresence, motion } from "framer-motion"
import { FaSearch } from "react-icons/fa"

import ProjectTile from "@/components/projects/ProjectTile"
import { useTranslation } from "@/hooks/useTranslation"
import type { ProjectProps } from "@/lib/types"

export default function ProjectsClientUI({
  filteredProjects,
  paginatedProjects,
}: {
  filteredProjects: ProjectProps[]
  paginatedProjects: ProjectProps[]
}) {
  const t = useTranslation()

  return (
    <AnimatePresence mode="wait">
      {filteredProjects.length > 0 ? (
        <motion.div
          key="projects"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="grid grid-cols-1 gap-5 sm:grid-cols-2"
        >
          {paginatedProjects.map((project, index) => (
            <ProjectTile key={project.slug} {...project} priority={index === 0} />
          ))}
        </motion.div>
      ) : (
        <motion.div
          key="no-results"
          className="mx-auto mt-10 flex max-w-xl flex-col items-center rounded-2xl border border-dashed border-gray-300 px-6 py-12 text-center dark:border-gray-700"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 10 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
        >
          <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-accent-500/10 text-accent-600 dark:text-accent-400">
            <FaSearch className="h-5 w-5" aria-hidden />
          </span>

          <p className="text-lg font-bold text-gray-900 dark:text-white md:text-xl">
            {t.filter.noProjectsTitle}
          </p>

          <p className="mt-2 text-sm leading-7 text-gray-600 dark:text-gray-400 md:text-base">
            {t.filter.noProjectsDescription}
          </p>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
