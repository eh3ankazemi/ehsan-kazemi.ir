import fs from "fs"
import path from "path"
import { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import { compileMDX } from "next-mdx-remote/rsc"
import { BsStack } from "react-icons/bs"
import { FaCalendarAlt } from "react-icons/fa"
import rehypeHighlight from "rehype-highlight"
import remark_gfm from "remark-gfm"

import AnimatedArticle from "@/components/AnimatedArticle"
import BackToPageButton from "@/components/BackToPageButton"
import PageHeaderSync from "@/components/header/PageHeaderSync"
import { Timeline, TimelineItem } from "@/components/mdx/Timeline"
import TechBadge from "@/components/TechBadge"
import { siteMetadata } from "@/data/metadata"
import { getAllWorkItems } from "@/lib/mdx"
import { createArticleMetadata } from "@/lib/seo"
import { pageParams, WorkItemFrontmatter } from "@/lib/types"
import { calculateDuration } from "@/lib/utils"
import { UrlCheckerProvider } from "@/providers/UrlCheckerProvider"
import type { EmployeeRole, WithContext } from "schema-dts"

/**
 * Generate static parameters for the work item pages to be pre-rendered.
 */
export async function generateStaticParams() {
  const work = await getAllWorkItems()

  return work.map(item => ({
    slug: encodeURIComponent(item.slug),
  }))
}

/**
 * Generate dedicated page metadata for SEO.
 */
export async function generateMetadata(props: { params: pageParams }): Promise<Metadata> {
  const { slug } = await props.params
  const work = await getAllWorkItems()
  const post = work.find(w => w.slug === decodeURIComponent(slug))

  if (!post) {
    return {
      title: "Work Not Found",
    }
  }

  return createArticleMetadata({
    section: "work",
    slug: post.slug,
    isPersian: post.fa,
    title: `${post.company} - ${post.title}`,
    description: post.description,
    ...(post.end !== "Present" && { publishedTime: post.end }),
    tags: post.techStack,
  })
}

/**
 * Company logo (in a small bordered tile) above the company name.
 */
function CompanyHeader({ frontmatter }: { frontmatter: WorkItemFrontmatter }) {
  return (
    <>
      {frontmatter.logoUrl && (
        <span className="flex size-16 items-center justify-center rounded-2xl border border-gray-200 bg-white p-2 shadow-sm dark:border-gray-800 dark:bg-gray-900">
          <Image
            src={frontmatter.logoUrl}
            alt={`${frontmatter.company} logo`}
            width={48}
            height={48}
            className="rounded-lg object-contain"
          />
        </span>
      )}
      <h1 className="text-3xl font-bold leading-tight text-gray-900 dark:text-white sm:text-4xl">
        {frontmatter.company}
      </h1>
    </>
  )
}

/**
 * Renders a single work item for the given slug: reads the matching MDX file, compiles it and
 * shows it with the frontmatter information. Also embeds JSON-LD (schema.org EmployeeRole).
 */
export default async function WorkItemPage(props: { params: pageParams }) {
  const { slug } = await props.params
  const decodedSlug = decodeURIComponent(slug)
  const work = await getAllWorkItems()
  const post = work.find(w => w.slug === decodedSlug)

  if (!post) return notFound()

  const filePath = path.join(process.cwd(), "src", "data", "work", `${decodedSlug}.mdx`)

  let mdxSource: string
  try {
    mdxSource = await fs.promises.readFile(filePath, "utf-8")
  } catch {
    return notFound()
  }

  const { content, frontmatter } = await compileMDX<WorkItemFrontmatter>({
    source: mdxSource,
    components: {
      Timeline,
      TimelineItem,
    },
    options: {
      parseFrontmatter: true,
      mdxOptions: {
        remarkPlugins: [remark_gfm],
        rehypePlugins: [rehypeHighlight],
      },
    },
  })

  const jsonLd: WithContext<EmployeeRole> = {
    "@context": "https://schema.org",
    "@type": "EmployeeRole",
    roleName: frontmatter.title,
    name: frontmatter.company,
    description: frontmatter.description,
    startDate: frontmatter.start,
    ...(frontmatter.end !== "Present" && { endDate: frontmatter.end }),
    url: `${siteMetadata.siteUrl}/work/${post.slug}`,
  }

  const endLabel = frontmatter.fa && frontmatter.end === "Present" ? "اکنون" : frontmatter.end
  const duration = calculateDuration(
    frontmatter.start,
    frontmatter.end,
    frontmatter.fa ? "fa" : "en"
  )

  return (
    <>
      <UrlCheckerProvider />
      <PageHeaderSync
        title={frontmatter.title}
        subtitle={`${frontmatter.company} · ${frontmatter.start} - ${endLabel}`}
      />
      <AnimatedArticle lang={post.fa ? "fa" : "en"} dir={post.fa ? "rtl" : "ltr"}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
        />
        <div className="self-start">
          <BackToPageButton pageUrl="/work" />
        </div>

        {/* Header: company, role, summary and period */}
        <header className="mb-8 flex w-full max-w-2xl flex-col items-center text-center">
          {frontmatter.companyUrl ? (
            <Link
              href={frontmatter.companyUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-col items-center gap-3 transition-opacity hover:opacity-80"
            >
              <CompanyHeader frontmatter={frontmatter} />
            </Link>
          ) : (
            <div className="flex flex-col items-center gap-3">
              <CompanyHeader frontmatter={frontmatter} />
            </div>
          )}

          <p className="mt-3 text-lg font-semibold text-accent-700 dark:text-accent-400">
            {frontmatter.title}
          </p>

          <p className="mt-3 leading-8 text-gray-600 dark:text-gray-400">
            {frontmatter.description}
          </p>

          <p className="mt-4 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-sm text-gray-500 dark:text-gray-400">
            <FaCalendarAlt className="size-3.5" aria-hidden />
            <span>
              {frontmatter.start} - {endLabel}
            </span>
            <span aria-hidden className="size-1 rounded-full bg-gray-300 dark:bg-gray-700" />
            <span>{duration}</span>
          </p>
        </header>

        {/* Tech stack */}
        {frontmatter.techStack && frontmatter.techStack.length > 0 && (
          <section className="mb-8 flex w-full max-w-2xl flex-col items-center">
            <div className="mb-4 flex items-center gap-2 text-gray-900 dark:text-white">
              <BsStack aria-hidden />
              <h2 className="text-xl font-semibold">
                {frontmatter.fa ? "پشته فناوری" : "Tech Stack"}
              </h2>
            </div>
            <div className="flex flex-wrap justify-center gap-2.5">
              {frontmatter.techStack.map(techName => (
                <TechBadge key={techName} techName={techName} />
              ))}
            </div>
          </section>
        )}

        <hr className="mb-8 w-full max-w-3xl border-gray-200 dark:border-gray-800" />

        {/* Content of the .mdx file */}
        <div className="prose w-full max-w-3xl text-start dark:prose-invert">{content}</div>
      </AnimatedArticle>
    </>
  )
}
