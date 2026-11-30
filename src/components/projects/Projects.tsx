"use client"

import { useRouter, useSearchParams } from "next/navigation"
import { Suspense, useEffect, useMemo, useState } from "react"

import FilterDropdown from "@/components/FilterDropdown"
import SortDropdown from "@/components/SortDropdown"
import { paginationConfig } from "@/data/content"
import { useTranslation } from "@/hooks/useTranslation"
import { filterProjects, getFilterOptions, paginateItems, sortProjects } from "@/lib/utils"

import ActiveFilterChips from "../ActiveFilterChips"
import PaginationControls from "../PaginationControls"
import ProjectsClientUI from "./ProjectsClientUI"
import ProjectsNotFound from "./ProjectsNotFound"
import type { ProjectProps } from "@/lib/types"

const PROJECTS_PAGE_SIZE = paginationConfig.projectsPerPage

export default function Projects({
  projects,
  baseUrl,
}: {
  projects: ProjectProps[]
  baseUrl: string
}) {
  const t = useTranslation()
  const router = useRouter()
  const searchParams = useSearchParams()

  const techParam = searchParams.get("tech")
  const sortParam = searchParams.get("sort")
  const pageParam = searchParams.get("page")

  const currentPage = Number(pageParam) || 1
  const sortOrder: "newest" | "oldest" = sortParam === "oldest" ? "oldest" : "newest"

  // Applied technologies (from the URL)
  const selectedTechStack = useMemo(() => {
    if (!techParam) return []

    return techParam
      .split(",")
      .map(tech => tech.trim())
      .filter(Boolean)
  }, [techParam])

  // Draft selection (chosen in the dropdown, not applied yet)
  const [techDrafts, setTechDrafts] = useState(selectedTechStack)

  useEffect(() => {
    setTechDrafts(selectedTechStack)
  }, [selectedTechStack])

  // Projects in the current language only
  const languageProjects = useMemo(
    () => projects.filter(project => project.fa === t.isRTL),
    [projects, t.isRTL]
  )

  const projectsForLanguage = useMemo(
    () => sortProjects(filterProjects(languageProjects, selectedTechStack), sortOrder),
    [languageProjects, selectedTechStack, sortOrder]
  )

  const { items: paginatedProjects, totalPages } = useMemo(
    () => paginateItems(projectsForLanguage, currentPage, PROJECTS_PAGE_SIZE),
    [currentPage, projectsForLanguage]
  )

  const techOptions = useMemo(
    () => getFilterOptions(languageProjects, project => project.techStack),
    [languageProjects]
  )

  if (currentPage < 1 || (totalPages > 0 && currentPage > totalPages)) {
    return <ProjectsNotFound />
  }

  /** Updates the URL query. Any filter/sort change resets pagination. */
  const updateQuery = (mutate: (params: URLSearchParams) => void) => {
    const params = new URLSearchParams(searchParams.toString())

    mutate(params)
    params.delete("page")

    const query = params.toString()

    router.replace(query ? `${baseUrl}?${query}` : baseUrl, { scroll: false })
  }

  const applyTech = (techs: string[]) => {
    updateQuery(params => {
      if (techs.length) {
        params.set("tech", techs.join(","))
      } else {
        params.delete("tech")
      }
    })
  }

  const handleToggleTech = (tech: string) => {
    setTechDrafts(prev =>
      prev.includes(tech) ? prev.filter(item => item !== tech) : [...prev, tech]
    )
  }

  const handleApplyFilters = () => applyTech(techDrafts)

  const handleClearFilters = () => {
    setTechDrafts([])
    applyTech([])
  }

  const handleRemoveTech = (tech: string) => {
    const updated = selectedTechStack.filter(selectedTech => selectedTech !== tech)

    setTechDrafts(updated)
    applyTech(updated)
  }

  const handleSortChange = (order: "newest" | "oldest" | "asc" | "desc") => {
    const value = order === "oldest" || order === "asc" ? "oldest" : "newest"

    updateQuery(params => params.set("sort", value))
  }

  return (
    <section className="mx-auto max-w-4xl px-4">
      {/* Toolbar */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 pb-5 dark:border-gray-800">
        <Suspense fallback={null}>
          <FilterDropdown
            items={techOptions}
            selectedItems={techDrafts}
            onToggle={handleToggleTech}
            onApply={handleApplyFilters}
            onClear={handleClearFilters}
            placeholder={t.filter.technologies}
            resultCount={projectsForLanguage.length}
          />
        </Suspense>

        <Suspense fallback={null}>
          <SortDropdown
            sortOrder={sortOrder}
            onChange={handleSortChange}
            options={[
              { label: t.filter.newest, value: "newest" },
              { label: t.filter.oldest, value: "oldest" },
            ]}
          />
        </Suspense>
      </div>

      <ActiveFilterChips
        filters={selectedTechStack}
        onRemove={handleRemoveTech}
        onClearAll={selectedTechStack.length > 1 ? handleClearFilters : undefined}
        clearAllLabel={t.filter.clearAll}
      />

      <ProjectsClientUI
        filteredProjects={projectsForLanguage}
        paginatedProjects={paginatedProjects}
      />

      <PaginationControls
        currentPage={currentPage}
        totalPages={totalPages}
        baseUrl={baseUrl}
        searchParams={Object.fromEntries(searchParams.entries())}
      />
    </section>
  )
}
