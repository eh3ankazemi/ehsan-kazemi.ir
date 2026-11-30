import type { BlogPostFrontmatter, ProjectFrontmatter, WorkItemFrontmatter } from "@/lib/schemas"

/**
 * @description This type is used to define the params for a dynamic route in Next.js.
 */
export type pageParams = Promise<{ slug: string }>

/**
 * @description Blog post card data: the validated frontmatter plus the slug and reading time.
 * Derived from the Zod schema, so adding a frontmatter field only needs to happen in one place.
 */
export interface BlogPostProps extends BlogPostFrontmatter {
  slug: string
  readingTime?: number
}

export type { BlogPostFrontmatter } from "@/lib/schemas"

/**
 * @description Project card data: the validated frontmatter plus the slug.
 */
export interface ProjectProps extends ProjectFrontmatter {
  slug: string
}

export type { ProjectFrontmatter } from "@/lib/schemas"

/**
 * @description Work experience item: the validated frontmatter plus the slug.
 */
export interface WorkItemProps extends WorkItemFrontmatter {
  slug: string
}

export type { WorkItemFrontmatter } from "@/lib/schemas"

/**
 * @description This type is used to define the params for a dynamic tag route in Next.js.
 */
export type tagPageParams = Promise<{ tag: string }>

/**
 * @description Accent color themes available for the portfolio.
 * Set `siteMetadata.theme` in src/data/metadata.ts to one of these values.
 * Adding a theme here also requires an entry in `themeColors` (src/lib/og-theme.ts,
 * TypeScript will remind you) and a `[data-theme]` block in globals.css.
 */
export type Theme =
  "blue" | "purple" | "green" | "orange" | "rose" | "teal" | "indigo" | "amber" | "cyan" | "violet"

/**
 * @description Shape of the site-wide metadata configuration object in src/data/metadata.ts.
 */
export interface SiteMetadata {
  theme: Theme
  title: string
  description: string
  keywords: string[]
  author: {
    name: string
    url: string
  }
  siteUrl: string
  social: {
    twitter: string
  }
  sameAs?: string[]
  /** Set to null to use the auto-generated dynamic OG image for the home page. */
  ogImage: string | null
}
