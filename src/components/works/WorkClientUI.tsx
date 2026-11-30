import { AnimatePresence, motion } from "framer-motion"
import { FaSearch } from "react-icons/fa"

import WorkItem from "@/components/works/WorkItem"
import { useTranslation } from "@/hooks/useTranslation"
import type { WorkItemProps } from "@/lib/types"

export default function WorkClientUI({
  filteredWorkItems,
  paginatedWorkItems,
}: {
  filteredWorkItems: WorkItemProps[]
  paginatedWorkItems: WorkItemProps[]
}) {
  const t = useTranslation()

  return (
    <AnimatePresence mode="wait">
      {filteredWorkItems.length > 0 ? (
        <motion.div
          key="work-items"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="grid gap-5"
        >
          {paginatedWorkItems.map(item => (
            <WorkItem key={item.slug} {...item} />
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
            {t.filter.noWorkTitle}
          </p>

          <p className="mt-2 text-sm leading-7 text-gray-600 dark:text-gray-400 md:text-base">
            {t.filter.noWorkDescription}
          </p>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
