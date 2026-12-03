import { Metadata } from "next"
import { Suspense } from "react"

import PageIntro from "@/components/PageIntro"
import { Loading } from "@/components/ui/loading"
import WorkPageDetails from "@/components/works/WorkPageDetails"
import Works from "@/components/works/Works"
import { siteMetadata } from "@/data/metadata"
import { getAllWorkItems } from "@/lib/mdx"

const DESCRIPTION =
  "سوابق کاری، تجربه‌های حرفه‌ای، همکاری‌ها، نقش‌های شغلی و فناوری‌هایی که در پروژه‌های مختلف استفاده کرده‌ام را مشاهده کنید."

/**
 * Page metadata for SEO. The canonical URL is always "/work": sort, filter and page params are
 * excluded to avoid duplicate-content issues.
 */
export async function generateMetadata(): Promise<Metadata> {
  return {
    title: { absolute: "سوابق کاری و توسعه نرم‌افزار | احسان کاظمی" },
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
      title: "سوابق کاری و توسعه نرم‌افزار | احسان کاظمی",
      description: DESCRIPTION,
      type: "website",
      images: [{ url: siteMetadata.ogImage ?? "/icons/android-chrome-512x512.png" }],
    },
  }
}

/**
 * Work experience list, served at "/work". Filtering, sorting and pagination happen in the
 * client component, based on the URL query.
 */
export default async function WorkPage() {
  const work = await getAllWorkItems()
  const title = "سوابق کاری و توسعه نرم‌افزار | احسان کاظمی"
  const jsonLd = JSON.stringify({
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ProfilePage",
        "@id": `${siteMetadata.siteUrl}/work#webpage`,
        url: `${siteMetadata.siteUrl}/work`,
        name: title,
        description: DESCRIPTION,
        inLanguage: "fa-IR",
        isPartOf: { "@id": `${siteMetadata.siteUrl}/#website` },
        mainEntity: {
          "@type": "Person",
          "@id": `${siteMetadata.siteUrl}/#person`,
          name: siteMetadata.author.name,
          alternateName: "احسان کاظمی",
          url: siteMetadata.siteUrl,
          image: new URL(
            siteMetadata.ogImage ?? "/icons/android-chrome-512x512.png",
            siteMetadata.siteUrl
          ).toString(),
          jobTitle: "AI Engineer and Full-Stack Developer",
          description: siteMetadata.description,
          sameAs: siteMetadata.sameAs,
          hasPart: { "@id": `${siteMetadata.siteUrl}/work#experience-list` },
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "خانه", item: siteMetadata.siteUrl },
          {
            "@type": "ListItem",
            position: 2,
            name: "سوابق کاری",
            item: `${siteMetadata.siteUrl}/work`,
          },
        ],
      },
      {
        "@type": "ItemList",
        "@id": `${siteMetadata.siteUrl}/work#experience-list`,
        name: "سوابق کاری احسان کاظمی",
        numberOfItems: work.length,
        itemListElement: work.map((item, index) => ({
          "@type": "ListItem",
          position: index + 1,
          item: {
            "@type": "EmployeeRole",
            roleName: item.title,
            startDate: item.start,
            ...(item.end !== "Present" && { endDate: item.end }),
            description: item.description,
            worksFor: { "@type": "Organization", name: item.company },
            url: `${siteMetadata.siteUrl}/work/${encodeURIComponent(item.slug)}`,
          },
        })),
      },
    ],
  }).replace(/</g, "\\u003c")

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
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
      <WorkPageDetails />
    </>
  )
}
