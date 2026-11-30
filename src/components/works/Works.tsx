"use client"

import { useRouter, useSearchParams } from "next/navigation"
import { Suspense, useEffect, useMemo, useState } from "react"

import FilterDropdown from "@/components/FilterDropdown"
import SortDropdown from "@/components/SortDropdown"
import { paginationConfig } from "@/data/content"
import { useTranslation } from "@/hooks/useTranslation"
import { filterWorkItems, getFilterOptions, paginateItems, sortWorkItems } from "@/lib/utils"

import ActiveFilterChips from "../ActiveFilterChips"
import PaginationControls from "../PaginationControls"
import WorkClientUI from "./WorkClientUI"
import WorkNotFound from "./WorkNotFound"
import type { WorkItemProps } from "@/lib/types"

const WORK_PAGE_SIZE = paginationConfig.workItemsPerPage

export default function Works({ work, baseUrl }: { work: WorkItemProps[]; baseUrl: string }) {
  const router = useRouter()
  const t = useTranslation()
  const searchParams = useSearchParams()

  const companyParam = searchParams.get("company")
  const sortParam = searchParams.get("sort")
  const pageParam = searchParams.get("page")

  const currentPage = Number(pageParam) || 1
  const sortOrder: "newest" | "oldest" = sortParam === "oldest" ? "oldest" : "newest"

  // Applied companies (from the URL). Memoized so it is not a new array on every render.
  const selectedCompanies = useMemo(() => {
    if (!companyParam) return []

    return companyParam
      .split(",")
      .map(company => company.trim())
      .filter(Boolean)
  }, [companyParam])

  // Draft selection (chosen in the dropdown, not applied yet), synced when the URL changes
  const [companyDrafts, setCompanyDrafts] = useState(selectedCompanies)

  useEffect(() => {
    setCompanyDrafts(selectedCompanies)
  }, [selectedCompanies])

  // Work items in the current language only
  const languageWork = useMemo(
    () => work.filter(workItem => workItem.fa === t.isRTL),
    [work, t.isRTL]
  )

  const workItemsForLanguage = useMemo(
    () => sortWorkItems(filterWorkItems(languageWork, selectedCompanies), sortOrder),
    [languageWork, selectedCompanies, sortOrder]
  )

  const { items: paginatedWorkItems, totalPages } = useMemo(
    () => paginateItems(workItemsForLanguage, currentPage, WORK_PAGE_SIZE),
    [currentPage, workItemsForLanguage]
  )

  const companyOptions = useMemo(
    () => getFilterOptions(languageWork, workItem => [workItem.company]),
    [languageWork]
  )

  if (currentPage < 1 || (totalPages > 0 && currentPage > totalPages)) return <WorkNotFound />

  /** Updates the URL query. Any filter/sort change resets pagination. */
  const updateQuery = (mutate: (params: URLSearchParams) => void) => {
    const params = new URLSearchParams(searchParams.toString())

    mutate(params)
    params.delete("page")

    const query = params.toString()

    router.replace(query ? `${baseUrl}?${query}` : baseUrl, { scroll: false })
  }

  const applyCompanies = (companies: string[]) => {
    updateQuery(params => {
      if (companies.length) {
        params.set("company", companies.join(","))
      } else {
        params.delete("company")
      }
    })
  }

  const handleToggleCompany = (company: string) => {
    setCompanyDrafts(prev =>
      prev.includes(company) ? prev.filter(item => item !== company) : [...prev, company]
    )
  }

  const handleApplyFilters = () => applyCompanies(companyDrafts)

  const handleClearFilters = () => {
    setCompanyDrafts([])
    applyCompanies([])
  }

  const handleRemoveCompany = (company: string) => {
    const updated = selectedCompanies.filter(selectedCompany => selectedCompany !== company)

    setCompanyDrafts(updated)
    applyCompanies(updated)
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
            items={companyOptions}
            selectedItems={companyDrafts}
            onToggle={handleToggleCompany}
            onApply={handleApplyFilters}
            onClear={handleClearFilters}
            placeholder={t.filter.company}
            resultCount={workItemsForLanguage.length}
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
        filters={selectedCompanies}
        onRemove={handleRemoveCompany}
        onClearAll={selectedCompanies.length > 1 ? handleClearFilters : undefined}
        clearAllLabel={t.filter.clearAll}
      />

      <WorkClientUI
        filteredWorkItems={workItemsForLanguage}
        paginatedWorkItems={paginatedWorkItems}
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
