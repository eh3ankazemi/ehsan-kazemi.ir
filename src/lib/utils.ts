import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"
import type { Language } from "@/lib/locale"
import type { BlogPostProps, ProjectProps, WorkItemProps } from "@/lib/types"

/**
 * Combines class names using clsx and merges them with tailwind-merge.
 * @param inputs - Class names to combine.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Generates initials from a name (e.g., "John Doe" -> "JD").
 * @param name - the full name to abbreviate.
 */
export function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .map(word => word[0])
    .join("")
    .toUpperCase()
}

/** Parses a date-ish value into a timestamp; invalid or empty values become 0 so sorting stays stable. */
function toTime(value: string | undefined): number {
  const time = new Date(value || "").getTime()
  return Number.isNaN(time) ? 0 : time
}

export type LocalizedDuration = {
  en: string
  fa: string
}

// "fa-IR-u-ca-gregory" keeps the *Gregorian* calendar. Plain "fa-IR" uses the Persian (Jalali)
// calendar, which printed Jalali month names next to Gregorian years (e.g. "2024-01" -> "دی 2024").
const MONTH_FORMATTERS: Record<Language, Intl.DateTimeFormat> = {
  en: new Intl.DateTimeFormat("en-US", { month: "short" }),
  fa: new Intl.DateTimeFormat("fa-IR-u-ca-gregory", { month: "short" }),
}

const FA_NUMBER = new Intl.NumberFormat("fa-IR", { useGrouping: false })

/**
 * Formats a duration given start and end dates.
 * Can be used for work experience or project durations.
 * @param start - the start date in "YYYY-MM" format
 * @param end - the end date in "YYYY-MM" format or "Present"
 * @returns formatted duration string in English and Persian
 */
export function formatDuration(start: string, end: string): LocalizedDuration {
  const [startYear, startMonth] = start.split("-")
  const isPresent = end === "Present"
  const [endYear, endMonth] = isPresent ? ["", ""] : end.split("-")

  const monthName = (month: string, language: Language) =>
    MONTH_FORMATTERS[language].format(new Date(2000, parseInt(month, 10) - 1, 1))

  const yearText = (year: string, language: Language) =>
    language === "fa" ? FA_NUMBER.format(Number(year)) : year

  const build = (language: Language): string => {
    const from = `${monthName(startMonth, language)} ${yearText(startYear, language)}`

    if (isPresent) return `${from} – ${language === "fa" ? "اکنون" : "Present"}`
    if (start === end) return from

    if (startYear === endYear) {
      return `${monthName(startMonth, language)} – ${monthName(endMonth, language)} ${yearText(startYear, language)}`
    }
    return `${from} – ${monthName(endMonth, language)} ${yearText(endYear, language)}`
  }

  return { en: build("en"), fa: build("fa") }
}

/**
 * Calculate duration between two dates and format it LinkedIn-style
 * @param start - Start date string (e.g., "Jan 2020", "January 2020", "2020-01")
 * @param end - End date string or "Present"
 * @returns Formatted duration (e.g., "2 yrs 3 mos", "6 mos", "1 yr")
 */
export function calculateDuration(start: string, end: string, locale: Language = "en"): string {
  const parseDate = (dateStr: string): Date => {
    // Handle "Present" or similar
    if (dateStr.toLowerCase().includes("present") || dateStr.toLowerCase().includes("current")) {
      return new Date()
    }

    // Format: "Jan 2020", "January 2020"
    const monthYearMatch = dateStr.match(/^([A-Za-z]+)\s+(\d{4})$/)
    if (monthYearMatch) {
      return new Date(`${monthYearMatch[1]} 1, ${monthYearMatch[2]}`)
    }

    // Format: "2020-01", "2020/01"
    const dashMatch = dateStr.match(/^(\d{4})[-/](\d{2})$/)
    if (dashMatch) {
      return new Date(parseInt(dashMatch[1]), parseInt(dashMatch[2]) - 1, 1)
    }

    // Fallback to Date constructor
    return new Date(dateStr)
  }

  const startDate = parseDate(start)
  const endDate = parseDate(end)

  // Unparseable dates would otherwise render "NaN yrs".
  if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())) return ""

  // Calculate difference in months (never negative, even if the dates are swapped)
  const yearDiff = endDate.getFullYear() - startDate.getFullYear()
  const monthDiff = endDate.getMonth() - startDate.getMonth()
  const totalMonths = Math.max(0, yearDiff * 12 + monthDiff)

  const years = Math.floor(totalMonths / 12)
  const months = totalMonths % 12

  if (locale === "fa") {
    if (years === 0 && months === 0) return `${FA_NUMBER.format(1)} ماه`
    if (years === 0) return `${FA_NUMBER.format(months)} ماه`
    if (months === 0) return `${FA_NUMBER.format(years)} سال`

    return `${FA_NUMBER.format(years)} سال ${FA_NUMBER.format(months)} ماه`
  }

  if (years === 0 && months === 0) {
    return "1 mo"
  } else if (years === 0) {
    return `${months} mo${months > 1 ? "s" : ""}`
  } else if (months === 0) {
    return `${years} yr${years > 1 ? "s" : ""}`
  } else {
    return `${years} yr${years > 1 ? "s" : ""} ${months} mo${months > 1 ? "s" : ""}`
  }
}

/**
 * Escapes special XML characters in a string.
 * @param str - The string to escape.
 * @returns The escaped string with special XML characters replaced by their corresponding entities.
 */
export function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;")
}

/**
 * Normalizes a technology name into a slug: lowercase, words joined by hyphens,
 * everything except a-z, 0-9 and hyphens removed.
 * "C++" becomes "cpp" and "#" becomes "sharp" *before* symbols are stripped, so
 * "C", "C++" and "C#" no longer all collapse into "c".
 */
export function normalizeTechName(techName: string): string {
  return techName
    .toLowerCase()
    .trim()
    .replace(/\+\+/g, "pp")
    .replace(/#/g, "sharp")
    .replace(/\s+/g, "-")
    .replace(/[._]/g, "-")
    .replace(/[^a-z0-9-]/g, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
}

/**
 * Calculates estimated reading time for a block of text.
 * Assumes an average reading speed of 100 words per minute.
 * @param text - Raw text content (e.g., the full MDX file source).
 * @returns Estimated minutes to read, rounded up, never less than 1.
 */
export function getReadingTime(text: string): number {
  const words = text.trim().split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.ceil(words / 100))
}

/**
 * Computes the Sørensen–Dice coefficient similarity between two strings.
 * Uses bigram overlap: returns 1 for identical strings, 0 for no shared bigrams.
 *
 * @param a - First string to compare.
 * @param b - Second string to compare.
 * @returns A number between 0 and 1 representing the similarity of the two strings.
 */
export function diceCoefficient(a: string, b: string): number {
  if (!a.length || !b.length) return 0
  if (a === b) return 1

  const bigrams = (str: string) => {
    const s = str.toLowerCase()
    const pairs: string[] = []
    for (let i = 0; i < s.length - 1; i++) {
      pairs.push(s.slice(i, i + 2))
    }
    return pairs
  }

  const pairsA = bigrams(a)
  const pairsB = bigrams(b)
  const countsB = new Map<string, number>()
  for (const pair of pairsB) {
    countsB.set(pair, (countsB.get(pair) ?? 0) + 1)
  }

  let matches = 0
  for (const pair of pairsA) {
    const remaining = countsB.get(pair) ?? 0
    if (remaining > 0) {
      matches++
      countsB.set(pair, remaining - 1)
    }
  }
  return (2 * matches) / (pairsA.length + pairsB.length)
}

/**
 * Finds blog posts whose tags are most similar to a target tag using Dice coefficient.
 * Useful for suggesting posts when an exact tag match returns no results.
 *
 * @param posts - Array of blog posts to search through.
 * @param targetTag - The tag to compare against post tags.
 * @param maxPosts - Maximum number of similar posts to return (default: 3).
 * @returns An array of objects containing the post, its best matching tag, and the similarity score.
 */
export function getClosestTagPosts(
  posts: BlogPostProps[],
  targetTag: string,
  maxPosts = 3
): Array<{ post: BlogPostProps; bestScore: number; bestTag: string }> {
  return posts
    .map(post => {
      const tags = post.tags ?? []
      let bestScore = 0
      let bestTag = ""
      for (const tag of tags) {
        const score = diceCoefficient(tag, targetTag)
        if (score > bestScore) {
          bestScore = score
          bestTag = tag
        }
      }
      return { post, bestScore, bestTag }
    })
    .filter(({ bestScore }) => bestScore > 0)
    .sort((a, b) => b.bestScore - a.bestScore)
    .slice(0, maxPosts)
}

/**
 * Filters blog posts based on selected tags. If no tags are selected, returns all posts.
 * A post matches if it has at least one tag that is in the selectedTags array.
 *
 * @param posts - Array of blog posts to filter.
 * @param selectedTags - Array of tags to filter by. If empty, no filtering is applied.
 * @returns An array of blog posts that match the selected tags.
 */
export function filterBlogPosts(posts: BlogPostProps[], selectedTags: string[]): BlogPostProps[] {
  if (selectedTags.length === 0) return posts
  return posts.filter(post => post.tags?.some(tag => selectedTags.includes(tag)))
}

/**
 * Sorts blog posts by date in either ascending or descending order. Posts without a valid date are treated as the oldest.
 * @param posts - Array of blog posts to sort.
 * @param sortOrder - "asc" for oldest to newest, "desc" for newest to oldest.
 * @returns A new array of blog posts sorted by date according to the specified order.
 */
export function sortBlogPosts(posts: BlogPostProps[], sortOrder: "asc" | "desc"): BlogPostProps[] {
  return [...posts].sort((a, b) => {
    const diff = toTime(a.date) - toTime(b.date)
    return sortOrder === "asc" ? diff : -diff
  })
}

/**
 * Filters work items based on selected companies. If no companies are selected, returns all work items.
 * A work item matches if its company is in the selectedCompanies array.
 * @param work - Array of work items to filter.
 * @param selectedCompanies - Array of company names to filter by. If empty, no filtering is applied.
 * @returns An array of work items that match the selected companies.
 */
export function filterWorkItems(
  work: WorkItemProps[],
  selectedCompanies: string[]
): WorkItemProps[] {
  if (selectedCompanies.length === 0) return work
  return work.filter(item => selectedCompanies.includes(item.company))
}

/**
 * Shared sorting for anything that has a start / end period (work items and projects).
 * "newest": items still running ("Present") first, then by end date descending, ties by name.
 * "oldest": by start date ascending.
 */
function sortByPeriod<T>(
  items: T[],
  sortOrder: "newest" | "oldest",
  getPeriod: (item: T) => { start: string; end: string; name: string }
): T[] {
  return [...items].sort((a, b) => {
    const pa = getPeriod(a)
    const pb = getPeriod(b)

    if (sortOrder === "oldest") return toTime(pa.start) - toTime(pb.start)

    const aIsPresent = pa.end === "Present"
    const bIsPresent = pb.end === "Present"
    if (aIsPresent !== bIsPresent) return aIsPresent ? -1 : 1
    if (aIsPresent) return pa.name.localeCompare(pb.name)

    const endDiff = toTime(pb.end) - toTime(pa.end)
    return endDiff !== 0 ? endDiff : pa.name.localeCompare(pb.name)
  })
}

/**
 * Sorts work items by end date (newest first) or start date (oldest first). Work items with "Present" as end date are treated as the newest.
 * @param work - Array of work items to sort.
 * @param sortOrder - "newest" to sort by end date descending, "oldest" to sort by start date ascending.
 * @returns A new array of work items sorted according to the specified order.
 */
export function sortWorkItems(
  work: WorkItemProps[],
  sortOrder: "newest" | "oldest"
): WorkItemProps[] {
  return sortByPeriod(work, sortOrder, item => ({
    start: item.start,
    end: item.end,
    name: item.company,
  }))
}

/**
 * Filters projects based on selected technology stack. If no technologies are selected, returns all projects.
 * A project matches if it has at least one technology in its techStack that is in the selectedTechStack array.
 * @param projects - Array of projects to filter.
 * @param selectedTechStack - Array of technology names to filter by. If empty, no filtering is applied.
 * @returns An array of projects that match the selected technology stack.
 */
export function filterProjects(
  projects: ProjectProps[],
  selectedTechStack: string[]
): ProjectProps[] {
  if (selectedTechStack.length === 0) return projects
  return projects.filter(project =>
    selectedTechStack.some(tech => project.techStack?.includes(tech))
  )
}

/**
 * Sorts projects by end date (newest first) or start date (oldest first). Projects with "Present" as end date are treated as the newest.
 * @param projects - Array of projects to sort.
 * @param sortOrder - "newest" to sort by end date descending, "oldest" to sort by start date ascending.
 * @returns A new array of projects sorted according to the specified order.
 */
export function sortProjects(
  projects: ProjectProps[],
  sortOrder: "newest" | "oldest"
): ProjectProps[] {
  return sortByPeriod(projects, sortOrder, project => ({
    start: project.startDate,
    end: project.endDate,
    name: project.title,
  }))
}

/**
 * Paginates an array of items based on the current page and page size.
 * Returns the items for the current page and the total number of pages.
 * Invalid input (page < 1, NaN, page size < 1) is clamped instead of returning odd slices.
 * @param items - The array of items to paginate.
 * @param page - The current page number (1-based index).
 * @param pageSize - The number of items to display per page.
 * @returns An object containing the paginated items and the total number of pages.
 */
export function paginateItems<T>(
  items: T[],
  page: number,
  pageSize: number
): { items: T[]; totalPages: number } {
  const safePageSize = Math.max(1, Math.floor(pageSize) || 1)
  const safePage = Math.max(1, Math.floor(page) || 1)
  const totalPages = Math.ceil(items.length / safePageSize)
  const start = (safePage - 1) * safePageSize
  return { items: items.slice(start, start + safePageSize), totalPages }
}

/** Builds alphabetized filter options with counts from a collection. */
export function getFilterOptions<T>(
  items: readonly T[],
  getValues: (item: T) => readonly string[] | undefined
): Array<{ name: string; count: number }> {
  const counts = new Map<string, number>()

  for (const item of items) {
    for (const value of getValues(item) ?? []) {
      counts.set(value, (counts.get(value) ?? 0) + 1)
    }
  }

  return [...counts.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => a.name.localeCompare(b.name))
}
