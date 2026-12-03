import { Metadata } from "next"
import { Suspense } from "react"

import PageIntro from "@/components/PageIntro"
import Projects from "@/components/projects/Projects"
import { Loading } from "@/components/ui/loading"
import { siteMetadata } from "@/data/metadata"
import { getAllProjects } from "@/lib/mdx"

const DESCRIPTION =
  "مجموعه‌ای از پروژه‌های برنامه‌نویسی، توسعه وب، هوش مصنوعی و نرم‌افزار که توسط احسان کاظمی طراحی و پیاده‌سازی شده‌اند."

/**
 * Page metadata for SEO. The canonical URL is always "/projects": sort, filter and page params
 * are excluded to avoid duplicate-content issues.
 */
export async function generateMetadata(): Promise<Metadata> {
  return {
    title: { absolute: "پروژه‌های برنامه‌نویسی و توسعه نرم‌افزار | احسان کاظمی" },
    description: DESCRIPTION,
    alternates: {
      canonical: "/projects",
    },
    keywords: [
      "پروژه‌ها",
      "نمونه کار",
      "پورتفولیو",
      "احسان کاظمی",
      "توسعه وب",
      "برنامه نویسی",
      "Next.js",
      "React",
      "TypeScript",
      "هوش مصنوعی",
      "Full Stack Developer",
      "Software Engineer",
    ],
    openGraph: {
      title: "پروژه‌های برنامه‌نویسی و توسعه نرم‌افزار | احسان کاظمی",
      description: DESCRIPTION,
      type: "website",
      images: [{ url: siteMetadata.ogImage ?? "/icons/android-chrome-512x512.png" }],
    },
  }
}

/**
 * Projects list, served at "/projects". Filtering, sorting and pagination happen in the
 * client component, based on the URL query.
 */
export default async function ProjectsPage() {
  const projects = await getAllProjects()
  const jsonLd = JSON.stringify({
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${siteMetadata.siteUrl}/projects#webpage`,
        url: `${siteMetadata.siteUrl}/projects`,
        name: "پروژه‌های برنامه‌نویسی و توسعه نرم‌افزار | احسان کاظمی",
        description: DESCRIPTION,
        inLanguage: "fa-IR",
        isPartOf: { "@id": `${siteMetadata.siteUrl}/#website` },
        mainEntity: { "@id": `${siteMetadata.siteUrl}/projects#project-list` },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "خانه", item: siteMetadata.siteUrl },
          {
            "@type": "ListItem",
            position: 2,
            name: "پروژه‌ها",
            item: `${siteMetadata.siteUrl}/projects`,
          },
        ],
      },
      {
        "@type": "ItemList",
        "@id": `${siteMetadata.siteUrl}/projects#project-list`,
        name: "پروژه‌های احسان کاظمی",
        numberOfItems: projects.length,
        itemListElement: projects.map((project, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: project.title,
          url: `${siteMetadata.siteUrl}/projects/${encodeURIComponent(project.slug)}`,
        })),
      },
    ],
  }).replace(/</g, "\\u003c")

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      <PageIntro
        title={{ fa: "پروژه‌ها", en: "Projects" }}
        description={{
          fa: "نمونه‌هایی از پروژه‌های وب، هوش مصنوعی و نرم‌افزار که طراحی و پیاده‌سازی کرده‌ام.",
          en: "A selection of web, AI and software projects I have designed and built.",
        }}
      />
      <Suspense fallback={<Loading />}>
        <Projects projects={projects} baseUrl="/projects" />
      </Suspense>
    </>
  )
}
