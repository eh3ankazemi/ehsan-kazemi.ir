import { Metadata } from "next"
import { Suspense } from "react"

import PageIntro from "@/components/PageIntro"
import { Loading } from "@/components/ui/loading"
import Works from "@/components/works/Works"
import { getAllWorkItems } from "@/lib/mdx"

const DESCRIPTION =
  "سوابق کاری، تجربه‌های حرفه‌ای، همکاری‌ها، نقش‌های شغلی و فناوری‌هایی که در پروژه‌های مختلف استفاده کرده‌ام را مشاهده کنید."

/**
 * Page metadata for SEO. The canonical URL is always "/work": sort, filter and page params are
 * excluded to avoid duplicate-content issues.
 */
export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "سوابق کاری | احسان کاظمی",
    description: DESCRIPTION,
    alternates: {
      canonical: "/work",
    },
    keywords: [
      "احسان کاظمی",
      "سوابق کاری",
      "تجربه کاری",
      "رزومه",
      "سابقه شغلی",
      "برنامه نویس",
      "توسعه دهنده وب",
      "برنامه نویس فول استک",
      "Next.js",
      "React",
      "TypeScript",
      "AI Developer",
      "Web Developer",
      "Portfolio",
      "Work Experience",
    ],
    openGraph: {
      title: "سوابق کاری | احسان کاظمی",
      description: DESCRIPTION,
      type: "website",
    },
  }
}

/**
 * Work experience list, served at "/work". Filtering, sorting and pagination happen in the
 * client component, based on the URL query.
 */
export default async function WorkPage() {
  const work = await getAllWorkItems()

  return (
    <>
      <PageIntro
        title={{ fa: "سوابق کاری", en: "Work Experience" }}
        description={{
          fa: "مسیر حرفه‌ای من: شرکت‌ها، نقش‌ها و فناوری‌هایی که در هر مرحله با آن‌ها کار کرده‌ام.",
          en: "My professional journey: the companies, roles and technologies I have worked with.",
        }}
      />
      <Suspense fallback={<Loading />}>
        <Works work={work} baseUrl="/work" />
      </Suspense>
    </>
  )
}
