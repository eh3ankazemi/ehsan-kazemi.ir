"use client"

import { useRouter, useSearchParams } from "next/navigation"
import { Suspense, useEffect, useMemo, useState } from "react"

import ActiveFilterChips from "@/components/ActiveFilterChips"
import FilterDropdown from "@/components/FilterDropdown"
import PaginationControls from "@/components/PaginationControls"
import SortDropdown from "@/components/SortDropdown"
import { paginationConfig } from "@/data/content"
import { useTranslation } from "@/hooks/useTranslation"
import { filterBlogPosts, getFilterOptions, paginateItems, sortBlogPosts } from "@/lib/utils"

import BlogClientUI from "./BlogClientUI"
import BlogNotFound from "./BlogNotFound"
import type { BlogPostProps } from "@/lib/types"

const POSTS_PAGE_SIZE = paginationConfig.blogPostsPerPage

export default function Blogs({ posts, baseUrl }: { posts: BlogPostProps[]; baseUrl: string }) {
  const router = useRouter()
  const t = useTranslation()
  const searchParams = useSearchParams()

  // Query params
  const tagsParam = searchParams.get("tags")
  const sortParam = searchParams.get("sort")
  const pageParam = searchParams.get("page")

  const currentPage = Number(pageParam) || 1
  const sortOrder: "asc" | "desc" = sortParam === "asc" ? "asc" : "desc"

  // Selected tags (applied, from the URL)
  const selectedTags = useMemo(() => {
    if (!tagsParam) return []

    return tagsParam
      .split(",")
      .map(tag => tag.trim())
      .filter(Boolean)
  }, [tagsParam])

  // Draft tags (chosen in the dropdown, not applied yet)
  const [tagDrafts, setTagDrafts] = useState(selectedTags)

  useEffect(() => {
    setTagDrafts(selectedTags)
  }, [selectedTags])

  // Posts in the current language only
  const languagePosts = useMemo(() => posts.filter(post => post.fa === t.isRTL), [posts, t.isRTL])

  // Filter + sort (language filter first so counts and pagination stay consistent)
  const postsForLanguage = useMemo(
    () => sortBlogPosts(filterBlogPosts(languagePosts, selectedTags), sortOrder),
    [languagePosts, selectedTags, sortOrder]
  )

  // Pagination
  const { items: paginatedPosts, totalPages } = useMemo(
    () => paginateItems(postsForLanguage, currentPage, POSTS_PAGE_SIZE),
    [currentPage, postsForLanguage]
  )

  const tagOptions = useMemo(
    () => getFilterOptions(languagePosts, post => post.tags),
    [languagePosts]
  )

  // Invalid page
  if (currentPage < 1 || (totalPages > 0 && currentPage > totalPages)) {
    return <BlogNotFound />
  }

  /** Updates the URL query. Any filter/sort change resets pagination. */
  const updateQuery = (mutate: (params: URLSearchParams) => void) => {
    const params = new URLSearchParams(searchParams.toString())

    mutate(params)
    params.delete("page")

    const query = params.toString()

    router.replace(query ? `${baseUrl}?${query}` : baseUrl, { scroll: false })
  }

  const applyTags = (tags: string[]) => {
    updateQuery(params => {
      if (tags.length) {
        params.set("tags", tags.join(","))
      } else {
        params.delete("tags")
      }
    })
  }

  const handleToggleTag = (tag: string) => {
    setTagDrafts(prev => (prev.includes(tag) ? prev.filter(item => item !== tag) : [...prev, tag]))
  }

  const handleApplyFilters = () => applyTags(tagDrafts)

  const handleClearFilters = () => {
    setTagDrafts([])
    applyTags([])
  }

  const handleRemoveTag = (tag: string) => {
    const updated = selectedTags.filter(selectedTag => selectedTag !== tag)

    setTagDrafts(updated)
    applyTags(updated)
  }

  const handleSortChange = (order: "asc" | "desc" | "newest" | "oldest") => {
    const value = order === "asc" ? "asc" : "desc"

    updateQuery(params => params.set("sort", value))
  }

  return (
    <section className="mx-auto max-w-4xl px-4">
      {/* Toolbar */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 pb-5 dark:border-gray-800">
        <Suspense fallback={null}>
          <FilterDropdown
            items={tagOptions}
            selectedItems={tagDrafts}
            onToggle={handleToggleTag}
            onApply={handleApplyFilters}
            onClear={handleClearFilters}
            placeholder={t.filter.tags}
            resultCount={postsForLanguage.length}
          />
        </Suspense>

        <Suspense fallback={null}>
          <SortDropdown
            sortOrder={sortOrder}
            onChange={handleSortChange}
            options={[
              { label: t.filter.newest, value: "desc" },
              { label: t.filter.oldest, value: "asc" },
            ]}
          />
        </Suspense>
      </div>

      <ActiveFilterChips
        filters={selectedTags}
        onRemove={handleRemoveTag}
        onClearAll={selectedTags.length > 1 ? handleClearFilters : undefined}
        clearAllLabel={t.filter.clearAll}
      />

      <BlogClientUI filteredPosts={postsForLanguage} paginatedPosts={paginatedPosts} />

      <PaginationControls
        currentPage={currentPage}
        totalPages={totalPages}
        baseUrl={baseUrl}
        searchParams={Object.fromEntries(searchParams.entries())}
      />
    </section>
  )
}
