import { Metadata } from "next"
import { Suspense } from "react"

import PageIntro from "@/components/PageIntro"
import Projects from "@/components/projects/Projects"
import { Loading } from "@/components/ui/loading"
import { getAllProjects } from "@/lib/mdx"

const DESCRIPTION =
  "مجموعه‌ای از پروژه‌های برنامه‌نویسی، توسعه وب، هوش مصنوعی و نرم‌افزار که توسط احسان کاظمی طراحی و پیاده‌سازی شده‌اند."

/**
 * Page metadata for SEO. The canonical URL is always "/projects": sort, filter and page params
 * are excluded to avoid duplicate-content issues.
 */
export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "پروژه‌ها | احسان کاظمی",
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
      title: "پروژه‌ها | احسان کاظمی",
      description: DESCRIPTION,
      type: "website",
    },
  }
}

/**
 * Projects list, served at "/projects". Filtering, sorting and pagination happen in the
 * client component, based on the URL query.
 */
export default async function ProjectsPage() {
  const projects = await getAllProjects()

  return (
    <>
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
