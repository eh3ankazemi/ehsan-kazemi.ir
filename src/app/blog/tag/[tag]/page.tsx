import { Metadata } from "next"
import { notFound } from "next/navigation"

import Tag from "@/components/blog/Tag"
import { siteMetadata } from "@/data/metadata"
import { getAllBlogPosts } from "@/lib/mdx"

type PageProps = {
  params: Promise<{
    tag: string
  }>
}

export const dynamicParams = false

/** Decodes a URL segment; returns it unchanged if it is not valid percent-encoding. */
function safeDecode(value: string): string {
  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}

export async function generateStaticParams() {
  const posts = await getAllBlogPosts()

  // The page matches tags case-insensitively, so "React" and "react" would render the same
  // posts. Keep one page per tag (the first spelling found) to avoid duplicate content.
  const firstSpelling = new Map<string, string>()
  for (const tag of posts.flatMap(post => post.tags ?? [])) {
    const key = tag.toLowerCase()
    if (!firstSpelling.has(key)) firstSpelling.set(key, tag)
  }

  return [...firstSpelling.values()].sort().map(tag => ({
    // Next.js encodes dynamic route params when it builds the URL. Returning an
    // encoded value here would turn spaces into %2520 in the generated path.
    tag,
  }))
}

/**
 * Generate metadata for SEO
 */
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { tag } = await params
  const decodedTag = safeDecode(tag)

  const title = `پست‌های برچسب‌گذاری شده "${decodedTag}" | احسان کاظمی`
  const description = `مرور پست‌های وبلاگ با برچسب‌های ${decodedTag}.`
  // Must point at the URL that actually exists. Only the generated spelling is a valid page
  // (dynamicParams = false), so lower-casing it here could point at a 404.
  const canonical = `/blog/tag/${encodeURIComponent(decodedTag)}`

  return {
    // `absolute` skips the root "%s | Ehsan Kazemi" template; the title already ends
    // with the author's name, so the template would add it a second time.
    title: { absolute: title },
    description,
    alternates: { canonical },
    openGraph: {
      title,
      description,
      url: canonical,
      type: "website",
      images: [{ url: siteMetadata.ogImage ?? "/icons/android-chrome-512x512.png" }],
    },
  }
}

/**
 * Blog posts filtered by a specific tag.
 */
export default async function BlogTagPage({ params }: PageProps) {
  const { tag } = await params
  const decodedTag = safeDecode(tag)
  const wanted = decodedTag.toLowerCase()

  const posts = await getAllBlogPosts()
  const filteredPosts = posts.filter(post => post.tags?.some(t => t.toLowerCase() === wanted))

  if (filteredPosts.length === 0) return notFound()

  const pageUrl = `${siteMetadata.siteUrl}/blog/tag/${encodeURIComponent(decodedTag)}`
  const jsonLd = JSON.stringify({
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${pageUrl}#webpage`,
        url: pageUrl,
        name: `پست‌های برچسب‌گذاری شده «${decodedTag}» | احسان کاظمی`,
        description: `مرور پست‌های وبلاگ با برچسب ${decodedTag}.`,
        inLanguage: ["fa-IR", "en-US"],
        isPartOf: { "@id": `${siteMetadata.siteUrl}/#website` },
        mainEntity: { "@id": `${pageUrl}#article-list` },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "خانه", item: siteMetadata.siteUrl },
          { "@type": "ListItem", position: 2, name: "وبلاگ", item: `${siteMetadata.siteUrl}/blog` },
          { "@type": "ListItem", position: 3, name: decodedTag, item: pageUrl },
        ],
      },
      {
        "@type": "ItemList",
        "@id": `${pageUrl}#article-list`,
        name: `نوشته‌های وبلاگ با برچسب ${decodedTag}`,
        numberOfItems: filteredPosts.length,
        itemListElement: filteredPosts.map((post, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: post.title,
          url: `${siteMetadata.siteUrl}/blog/${encodeURIComponent(post.slug)}`,
        })),
      },
    ],
  }).replace(/</g, "\\u003c")

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      <Tag Posts={filteredPosts} decodedTag={decodedTag} />
    </>
  )
}
