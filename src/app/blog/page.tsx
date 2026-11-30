import { Metadata } from "next"
import { Suspense } from "react"

import Blogs from "@/components/blog/Blog"
import PageIntro from "@/components/PageIntro"
import { Loading } from "@/components/ui/loading"
import { getAllBlogPosts } from "@/lib/mdx"

const title = "وبلاگ | احسان کاظمی"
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
  },
}

/**
 * Blog list page, served at "/blog". Filtering, sorting and pagination happen in the
 * client component, based on the URL query.
 */
export default async function BlogPage() {
  const posts = await getAllBlogPosts()

  return (
    <>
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
