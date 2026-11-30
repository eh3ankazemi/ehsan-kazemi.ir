import { readFile } from "fs/promises"
import path from "path"
import type { MDXComponents } from "mdx/types"
import type { Metadata } from "next"
import Image from "next/image"
import { notFound } from "next/navigation"
import { compileMDX } from "next-mdx-remote/rsc"
import type { ReactElement } from "react"
import { FaBookOpen, FaRegCalendarAlt } from "react-icons/fa"
import rehypeHighlight from "rehype-highlight"
import rehypeSlug from "rehype-slug"
import remarkGfm from "remark-gfm"
import AnimatedArticle from "@/components/AnimatedArticle"
import BackToPageButton from "@/components/BackToPageButton"
import BlogTag from "@/components/blog/BlogTag"
import SimilarBlogPosts from "@/components/blog/SimilarBlogPosts"
import TableOfContents from "@/components/blog/TableOfContents"
import PageHeaderSync from "@/components/header/PageHeaderSync"
import { CodeBlock } from "@/components/mdx/CodeBlock"
import { InlineCode } from "@/components/mdx/InlineCode"
import { siteMetadata } from "@/data/metadata"
import { getAllBlogPosts } from "@/lib/mdx"
import { contentAlternates, createArticleMetadata } from "@/lib/seo"
import { pageParams } from "@/lib/types"
import { getReadingTime } from "@/lib/utils"
import en from "@/messages/en.json"
import fa from "@/messages/fa.json"
import { UrlCheckerProvider } from "@/providers/UrlCheckerProvider"
import type { BlogPosting, WithContext } from "schema-dts"

const BLOG_DIR = path.join(process.cwd(), "src", "data", "blog")

// Server component: the useTranslation hook is not available here, so read the messages directly.
const messages = { en, fa }

/** Unknown slugs 404 instead of being rendered on demand (also required for static export). */
export const dynamicParams = false

type PreProps = {
  children: ReactElement<{
    className?: string
    children: string
  }>
}

/** Created once at module load instead of on every request. */
const mdxComponents: MDXComponents = {
  pre: ({ children }: PreProps) => {
    const child = children

    if (child?.props && typeof child.props.className === "string") {
      return <CodeBlock {...child.props} />
    }

    return <pre>{children}</pre>
  },

  code: ({ children, className }) => {
    // Block-level code is handled by <pre> tags, so we can assume this is inline
    if (className) {
      return <code className={className}>{children}</code>
    }

    return <InlineCode>{children}</InlineCode>
  },

  Image,
}

/** Decodes a URL segment; returns it unchanged if it is not valid percent-encoding. */
function safeDecode(value: string): string {
  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}

/**
 * Formats a "YYYY-MM-DD" date. `timeZone: "UTC"` keeps the day stable: dates are parsed
 * as UTC midnight, and formatting them in a western timezone would show the previous day.
 */
function formatPostDate(date: string, locale: string, month: "short" | "long"): string {
  return new Date(date).toLocaleDateString(locale, {
    year: "numeric",
    month,
    day: "numeric",
    timeZone: "UTC",
  })
}

async function findPost(rawSlug: string) {
  const slug = safeDecode(rawSlug)
  const posts = await getAllBlogPosts()
  return { posts, post: posts.find(p => p.slug === slug) }
}

/**
 * Generate static parameters for the blog post pages to be pre-rendered.
 * Values are returned unencoded: Next.js encodes them when it builds the URL
 * (the same rule the tag page documents). For plain ASCII slugs there is no difference.
 */
export async function generateStaticParams() {
  const posts = await getAllBlogPosts()
  return posts.map(post => ({ slug: post.slug }))
}

/**
 * Generate metadata for SEO
 */
export async function generateMetadata(props: { params: pageParams }): Promise<Metadata> {
  const { slug } = await props.params
  const { post } = await findPost(slug)

  if (!post) {
    return {
      title: "Blog Post Not Found",
      robots: { index: false, follow: false },
    }
  }

  return createArticleMetadata({
    section: "blog",
    slug: post.slug,
    isPersian: post.fa,
    title: post.title,
    description: post.summary,
    publishedTime: post.date,
    tags: post.tags,
  })
}

/**
 * BlogPostPage component that renders a single blog post based on the slug.
 */
export default async function BlogPostPage(props: { params: pageParams }) {
  const { slug } = await props.params
  const { posts, post } = await findPost(slug)
  if (!post) return notFound()

  // `post.slug` comes from the list of real MDX files, so it can never point outside BLOG_DIR.
  let mdxSource: string
  try {
    mdxSource = await readFile(path.join(BLOG_DIR, `${post.slug}.mdx`), "utf-8")
  } catch {
    return notFound()
  }

  const { content } = await compileMDX({
    source: mdxSource,
    options: {
      parseFrontmatter: true,
      mdxOptions: {
        remarkPlugins: [remarkGfm],
        rehypePlugins: [
          rehypeSlug, // Automatically adds IDs to headings
          [rehypeHighlight, { ignoreMissing: true }],
        ],
      },
    },
    components: mdxComponents,
  })

  const locale = post.fa ? "fa-IR" : "en-US"
  const t = messages[post.fa ? "fa" : "en"]

  // The list loader already computed this; only fall back if it is missing.
  const readingTime = post.readingTime ?? getReadingTime(mdxSource)
  const readingTimeText = `${post.fa ? new Intl.NumberFormat("fa-IR").format(readingTime) : readingTime} ${t.minRead}`

  const url = `${siteMetadata.siteUrl}${contentAlternates("blog", post.slug, post.fa).canonical}`
  const person = {
    "@type": "Person" as const,
    // Same id as the Person in the home page's JSON-LD, so search engines link the two.
    "@id": `${siteMetadata.siteUrl}/#person`,
    name: t.homeIntro.name,
    url: siteMetadata.siteUrl,
  }

  const jsonLd: WithContext<BlogPosting> = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.summary,
    ...(siteMetadata.ogImage && {
      image: new URL(siteMetadata.ogImage, siteMetadata.siteUrl).toString(),
    }),
    inLanguage: post.fa ? "fa-IR" : "en",
    datePublished: new Date(post.date).toISOString(),
    url,
    mainEntityOfPage: url,
    ...(post.tags && post.tags.length > 0 && { keywords: post.tags.join(", ") }),
    author: person,
    publisher: person,
  }

  const headerSubtitle = `${post.fa ? "وبلاگ احسان کاظمی" : "Ehsan Kazemi's Blog"} · ${formatPostDate(
    post.date,
    locale,
    "short"
  )}`

  const metaChip =
    "flex items-center gap-1.5 rounded-full bg-gray-100 px-3 py-1 dark:bg-gray-800"

  return (
    <>
      <UrlCheckerProvider />
      <PageHeaderSync title={post.title} subtitle={headerSubtitle} />
      <AnimatedArticle lang={post.fa ? "fa" : "en"} dir={post.fa ? "rtl" : "ltr"}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
        />
        <BackToPageButton pageUrl="/blog" />
        <h1 className="mb-5 text-center text-3xl font-black leading-tight md:text-4xl">
          {post.title}
        </h1>

        <div className="mb-8 flex flex-wrap items-center justify-center gap-2 text-sm text-gray-600 dark:text-gray-400">
          <span className={metaChip}>
            <FaRegCalendarAlt
              className="shrink-0 text-accent-600 dark:text-accent-400"
              aria-hidden="true"
            />
            <time dateTime={post.date}>{formatPostDate(post.date, locale, "long")}</time>
          </span>
          <span className={metaChip}>
            <FaBookOpen
              className="shrink-0 text-accent-600 dark:text-accent-400"
              aria-hidden="true"
            />
            {readingTimeText}
          </span>
        </div>

        {/* Display current blog post tags */}
        {post.tags && post.tags.length > 0 && (
          <div className="mb-8 flex flex-wrap items-center justify-center gap-2 text-center">
            {post.tags.map(tag => (
              <BlogTag key={tag} tag={tag} href={`/blog/tag/${encodeURIComponent(tag)}`} />
            ))}
          </div>
        )}

        {/* Table of Contents */}
        <TableOfContents />

        {/* text-start follows the article's own dir. The old `rtl:text-right` also matched
            English posts on a Persian page, because <html dir="rtl"> is still an ancestor.
            overflow-x-auto lets wide tables scroll instead of being cut off. */}
        <div className="prose dark:prose-invert max-w-full overflow-x-auto text-start prose-headings:scroll-mt-24">
          {content}
        </div>
        <SimilarBlogPosts allPosts={posts} currentPostPlug={post.slug} maxPosts={3} />
      </AnimatedArticle>
    </>
  )
}
