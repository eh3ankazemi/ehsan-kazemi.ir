import { z } from "zod"

/** Full calendar date, e.g. 2026-07-14 (used by blog posts). */
const fullDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Must be YYYY-MM-DD")

/**
 * Year and month, e.g. 2026-07. Duration helpers (formatDuration, sorting)
 * rely on this exact shape, so a typo is caught at build time instead of
 * silently rendering "Invalid Date" on the page.
 */
const yearMonth = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, "Must be YYYY-MM")

/** End of a period: a YYYY-MM month, or "Present" for something ongoing. */
const endYearMonth = z.union([yearMonth, z.literal("Present")])

export const BlogFrontmatterSchema = z.object({
  fa: z.boolean(),
  title: z.string().min(1),
  summary: z.string(),
  date: fullDate,
  tags: z.array(z.string()).optional(),
})

export const WorkItemFrontmatterSchema = z.object({
  fa: z.boolean(),
  company: z.string().min(1),
  title: z.string().min(1),
  start: yearMonth,
  end: endYearMonth,
  description: z.string(),
  locations: z.array(z.string()),
  logoUrl: z.string().optional(),
  companyUrl: z.string().optional(),
  techStack: z.array(z.string()).optional(),
})

export const ProjectFrontmatterSchema = z.object({
  fa: z.boolean(),
  title: z.string().min(1),
  image: z.string(),
  description: z.string(),
  startDate: yearMonth,
  endDate: endYearMonth,
  techStack: z.array(z.string()),
  teamSize: z.number().int().positive().optional(),
  role: z.string().optional(),
  githubUrl: z.string().optional(),
  paperUrl: z.string().optional(),
  cafebazaar: z.string().optional(),
  myket: z.string().optional(),
})

export type BlogPostFrontmatter = z.infer<typeof BlogFrontmatterSchema>
export type WorkItemFrontmatter = z.infer<typeof WorkItemFrontmatterSchema>
export type ProjectFrontmatter = z.infer<typeof ProjectFrontmatterSchema>
