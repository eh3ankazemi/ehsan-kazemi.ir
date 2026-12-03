import { Metadata } from "next"
import { Suspense } from "react"

import Blogs from "@/components/blog/Blog"
import PageIntro from "@/components/PageIntro"
import { Loading } from "@/components/ui/loading"
import { siteMetadata } from "@/data/metadata"
import { getAllBlogPosts } from "@/lib/mdx"

const title = "وبلاگ توسعه نرم‌افزار و هوش مصنوعی | احسان کاظمی"
const description =
  "آخرین پست‌های وبلاگ من در مورد توسعه نرم‌افزار، فناوری و موارد دیگر را بخوانید."

/**
 * Metadata for SEO. Static, so a plain object is enough (no async function needed).
 * `absolute` skips the root "%s | Ehsan Kazemi" template, which would otherwise be
 * appended to a title that already ends with the author's name.
 */
export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: {
    canonical: "/blog",
  },
  openGraph: {
    title,
    description,
    url: "/blog",
    type: "website",
    images: [{ url: siteMetadata.ogImage ?? "/icons/android-chrome-512x512.png" }],
  },
}

/**
 * Blog list page, served at "/blog". Filtering, sorting and pagination happen in the
 * client component, based on the URL query.
 */
export default async function BlogPage() {
  const posts = await getAllBlogPosts()
  const jsonLd = JSON.stringify({
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${siteMetadata.siteUrl}/blog#webpage`,
        url: `${siteMetadata.siteUrl}/blog`,
        name: title,
        description,
        inLanguage: ["fa-IR", "en-US"],
        isPartOf: { "@id": `${siteMetadata.siteUrl}/#website` },
        mainEntity: { "@id": `${siteMetadata.siteUrl}/blog#article-list` },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "خانه", item: siteMetadata.siteUrl },
          { "@type": "ListItem", position: 2, name: "وبلاگ", item: `${siteMetadata.siteUrl}/blog` },
        ],
      },
      {
        "@type": "ItemList",
        "@id": `${siteMetadata.siteUrl}/blog#article-list`,
        name: "نوشته‌های وبلاگ احسان کاظمی",
        numberOfItems: posts.length,
        itemListElement: posts.map((post, index) => ({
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
      <PageIntro
        title={{ fa: "وبلاگ", en: "Blog" }}
        description={{
          fa: "نوشته‌هایی درباره‌ی توسعه‌ی نرم‌افزار، هوش مصنوعی و فناوری.",
          en: "Writing about software development, AI and technology.",
        }}
      />
      <Suspense fallback={<Loading />}>
        <Blogs posts={posts} baseUrl="/blog" />
      </Suspense>
    </>
  )
}
