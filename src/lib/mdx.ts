import { readdir, readFile } from "fs/promises"
import path from "path"
import { compileMDX } from "next-mdx-remote/rsc"
import { z } from "zod"
import {
  BlogFrontmatterSchema,
  ProjectFrontmatterSchema,
  WorkItemFrontmatterSchema,
} from "@/lib/schemas"
import { BlogPostProps, ProjectProps, WorkItemProps } from "@/lib/types"
import { getReadingTime, sortBlogPosts, sortWorkItems } from "@/lib/utils"

const IS_PRODUCTION = process.env.NODE_ENV === "production"

/**
 * Wraps an async loader so the work only happens once per process in production.
 * - The *promise* is cached, so simultaneous callers (the home page and a list page
 *   rendering together) share one disk read instead of racing.
 * - A failed load is not cached, so the next call can retry.
 * - In development nothing is cached, so edits to .mdx files show up without a restart.
 */
function cached<T>(load: () => Promise<T>): () => Promise<T> {
  let pending: Promise<T> | null = null

  return () => {
    if (!IS_PRODUCTION) return load()

    if (!pending) {
      pending = load().catch(error => {
        pending = null
        throw error
      })
    }
    return pending
  }
}

/**
 * Reads every .mdx file in a directory, parses frontmatter with a Zod schema,
 * maps it to the desired props shape, and optionally sorts the results.
 * @param dirPath  - Absolute path to the directory containing .mdx files.
 * @param schema   - Zod schema used to parse and validate frontmatter.
 * @param map      - Transforms (slug, frontmatter) into the final props object.
 * @param sort     - Optional comparator for the final array.
 */
async function loadMDXDirectory<TFrontmatter, TProps>(
  dirPath: string,
  schema: z.ZodSchema<TFrontmatter>,
  map: (slug: string, frontmatter: TFrontmatter, fileContent: string) => TProps,
  sort?: (a: TProps, b: TProps) => number
): Promise<TProps[]> {
  // Sorted file names keep the output order identical on every OS and run.
  const mdxFiles = (await readdir(dirPath)).filter(file => file.endsWith(".mdx")).sort()

  const items = await Promise.all(
    mdxFiles.map(async file => {
      const fileContent = await readFile(path.join(dirPath, file), "utf-8")
      const slug = path.basename(file, ".mdx")

      try {
        const { frontmatter: raw } = await compileMDX<TFrontmatter>({
          source: fileContent,
          options: { parseFrontmatter: true },
        })

        const frontmatter = schema.parse(raw)
        return map(slug, frontmatter, fileContent)
      } catch (error) {
        if (error instanceof z.ZodError) {
          const issues = error.issues.map(i => `${i.path.join(".")}: ${i.message}`).join(", ")
          throw new Error(`Invalid frontmatter in ${file}: ${issues}`)
        }
        throw new Error(
          `Failed to parse ${file}: ${error instanceof Error ? error.message : String(error)}`
        )
      }
    })
  )

  return sort ? items.sort(sort) : items
}

/**
 * Scans the blog directory, parses all MDX files, and returns blog posts
 * sorted by date descending. Cached in production.
 */
export const getAllBlogPosts = cached(async (): Promise<BlogPostProps[]> => {
  const blogDir = path.join(process.cwd(), "src", "data", "blog")

  const posts = await loadMDXDirectory(
    blogDir,
    BlogFrontmatterSchema,
    (slug, fm, fileContent): BlogPostProps => ({
      ...fm,
      slug,
      tags: fm.tags?.map(tag => tag.toLowerCase()),
      readingTime: getReadingTime(fileContent),
    })
  )

  return sortBlogPosts(posts, "desc")
})

/**
 * Scans the work directory, parses all MDX files, and returns work items
 * with ongoing roles first, then by end date descending. Cached in production.
 */
export const getAllWorkItems = cached(async (): Promise<WorkItemProps[]> => {
  const workDir = path.join(process.cwd(), "src", "data", "work")

  const items = await loadMDXDirectory(
    workDir,
    WorkItemFrontmatterSchema,
    (slug, fm): WorkItemProps => ({ ...fm, slug })
  )

  return sortWorkItems(items, "newest")
})

/**
 * Scans the projects directory, parses all MDX files, and returns projects
 * (in file-name order; pages sort them as needed). Cached in production.
 */
export const getAllProjects = cached(async (): Promise<ProjectProps[]> => {
  const projectsDir = path.join(process.cwd(), "src", "data", "projects")

  return loadMDXDirectory(projectsDir, ProjectFrontmatterSchema, (slug, fm): ProjectProps => ({
    ...fm,
    slug,
  }))
})
