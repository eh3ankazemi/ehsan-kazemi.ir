import fs from "fs"
import path from "path"
import { Metadata } from "next"
import { notFound } from "next/navigation"
import { compileMDX } from "next-mdx-remote/rsc"
import { BsCardImage, BsStack } from "react-icons/bs"
import rehypeHighlight from "rehype-highlight"
import remark_gfm from "remark-gfm"

import AnimatedArticle from "@/components/AnimatedArticle"
import BackToPageButton from "@/components/BackToPageButton"
import PageHeaderSync from "@/components/header/PageHeaderSync"
import ImageMdx from "@/components/mdx/ImageMdx"
import { MetadataLink } from "@/components/projects/MetadataLink"
import ProjectImageCarousel from "@/components/projects/ProjectImageCarousel"
import TechBadge from "@/components/TechBadge"
import { siteMetadata } from "@/data/metadata"
import { getAllProjects } from "@/lib/mdx"
import { createArticleMetadata } from "@/lib/seo"
import { pageParams, ProjectFrontmatter } from "@/lib/types"
import { formatDuration } from "@/lib/utils"
import { UrlCheckerProvider } from "@/providers/UrlCheckerProvider"

const IMAGE_EXTENSIONS = [".jpg", ".jpeg", ".webp", ".png", ".gif", ".svg", ".bmp"]

/**
 * Generate static parameters for the project pages to be pre-rendered.
 */
export async function generateStaticParams() {
  const projects = await getAllProjects()

  return projects.map(project => ({
    slug: encodeURIComponent(project.slug),
  }))
}

/**
 * Generate metadata for SEO.
 */
export async function generateMetadata(props: { params: pageParams }): Promise<Metadata> {
  const { slug } = await props.params
  const projects = await getAllProjects()
  const project = projects.find(p => p.slug === decodeURIComponent(slug))

  if (!project) {
    return {
      title: "Project Not Found",
    }
  }

  return createArticleMetadata({
    section: "projects",
    slug: project.slug,
    isPersian: project.fa,
    title: project.title,
    description: project.description,
    // Ongoing projects have no end date yet
    ...(project.endDate !== "Present" && { publishedTime: project.endDate }),
    tags: project.techStack,
  })
}

/**
 * Lists the photos of a project from public/projects/<slug>, in natural file-name order
 * (photo-2 before photo-10). Returns an empty list when the folder does not exist.
 */
async function getProjectImages(slug: string, title: string) {
  const projectPhotoDir = path.join(process.cwd(), "public", "projects", slug)

  try {
    const files = await fs.promises.readdir(projectPhotoDir)

    return files
      .filter(file => IMAGE_EXTENSIONS.includes(path.extname(file).toLowerCase()))
      .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
      .map((filename, index) => ({
        src: `/projects/${slug}/${filename}`,
        alt: `${title} ${index + 1}`,
      }))
  } catch {
    return []
  }
}

/**
 * Renders a single project for the given slug: reads the matching MDX file, compiles it and
 * shows it with the frontmatter information, a tech stack and an optional photo gallery.
 * Also embeds JSON-LD (schema.org CreativeWork); "<" is escaped so the JSON can never close
 * the script tag early.
 */
export default async function ProjectPage(props: { params: pageParams }) {
  const { slug } = await props.params
  const decodedSlug = decodeURIComponent(slug)
  const projects = await getAllProjects()
  const post = projects.find(p => p.slug === decodedSlug)

  if (!post) return notFound()

  const filePath = path.join(process.cwd(), "src", "data", "projects", `${decodedSlug}.mdx`)

  let mdxSource: string
  try {
    mdxSource = await fs.promises.readFile(filePath, "utf-8")
  } catch {
    return notFound()
  }

  const { content, frontmatter } = await compileMDX<ProjectFrontmatter>({
    source: mdxSource,
    components: { ImageMdx },
    options: {
      parseFrontmatter: true,
      mdxOptions: {
        remarkPlugins: [remark_gfm],
        rehypePlugins: [rehypeHighlight],
      },
    },
  })

  const duration = formatDuration(frontmatter.startDate, frontmatter.endDate)
  const projectImages = await getProjectImages(decodedSlug, frontmatter.title)
  const isPersian = Boolean(post.fa)

  // Project dates are stored with month precision; schema dates require a complete ISO date.
  const toIsoDate = (value: string) => (/^\d{4}-\d{2}$/.test(value) ? `${value}-01` : value)
  const pageUrl = new URL(`/projects/${encodeURIComponent(post.slug)}`, siteMetadata.siteUrl).href
  const projectUrl = `${pageUrl}#project`
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${pageUrl}#webpage`,
        name: frontmatter.title,
        url: pageUrl,
        inLanguage: isPersian ? "fa-IR" : "en",
        mainEntity: { "@id": projectUrl },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: isPersian ? "خانه" : "Home",
            item: siteMetadata.siteUrl,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: isPersian ? "پروژه‌ها" : "Projects",
            item: new URL("/projects", siteMetadata.siteUrl).href,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: frontmatter.title,
            item: pageUrl,
          },
        ],
      },
      {
        "@type": "CreativeWork",
        "@id": projectUrl,
        name: frontmatter.title,
        description: frontmatter.description,
        image: new URL(frontmatter.image, siteMetadata.siteUrl).href,
        inLanguage: isPersian ? "fa-IR" : "en",
        url: pageUrl,
        dateCreated: toIsoDate(frontmatter.startDate),
        ...(frontmatter.techStack &&
          frontmatter.techStack.length > 0 && { keywords: frontmatter.techStack.join(", ") }),
        ...(frontmatter.githubUrl && { codeRepository: frontmatter.githubUrl }),
        author: {
          "@type": "Person",
          name: siteMetadata.author.name,
          url: siteMetadata.siteUrl,
        },
      },
    ],
  }

  return (
    <>
      <UrlCheckerProvider />
      <PageHeaderSync
        title={frontmatter.title}
        subtitle={
          isPersian
            ? `پروژه‌ی احسان کاظمی · ${duration.fa}`
            : `A project by Ehsan Kazemi · ${duration.en}`
        }
      />
      <AnimatedArticle lang={isPersian ? "fa" : "en"} dir={isPersian ? "rtl" : "ltr"}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
        />
        <div className="self-start">
          <BackToPageButton pageUrl="/projects" />
        </div>

        {/* Header */}
        <header className="mb-6 flex w-full max-w-2xl flex-col items-center text-center">
          <h1 className="text-3xl font-bold leading-tight text-gray-900 dark:text-white sm:text-4xl">
            {frontmatter.title}
          </h1>
          <p className="mt-3 leading-8 text-gray-600 dark:text-gray-400">
            {frontmatter.description}
          </p>
        </header>

        {/* Metadata chips & links */}
        <MetadataLink frontmatter={frontmatter} duration={duration} />

        {/* Tech stack */}
        {frontmatter.techStack && frontmatter.techStack.length > 0 && (
          <section className="mb-8 flex w-full max-w-2xl flex-col items-center">
            <div className="mb-4 flex items-center gap-2 text-gray-900 dark:text-white">
              <BsStack aria-hidden />
              <h2 className="text-xl font-semibold">{isPersian ? "پشته فناوری" : "Tech Stack"}</h2>
            </div>
            <div className="flex flex-wrap justify-center gap-2.5">
              {frontmatter.techStack.map(techName => (
                <TechBadge key={techName} techName={techName} />
              ))}
            </div>
          </section>
        )}

        {/* Photo gallery, when the project has photos */}
        {projectImages.length > 0 && (
          <section className="mb-8 w-full">
            <div className="mb-4 flex items-center justify-center gap-2 text-gray-900 dark:text-white">
              <BsCardImage aria-hidden />
              <h2 className="text-xl font-semibold">
                {isPersian ? "گالری تصاویر" : "Project Gallery"}
              </h2>
            </div>
            <ProjectImageCarousel images={projectImages} />
          </section>
        )}

        <hr className="mb-8 w-full max-w-3xl border-gray-200 dark:border-gray-800" />

        {/* Content of the .mdx file */}
        <div className="prose w-full max-w-3xl text-start dark:prose-invert">{content}</div>
      </AnimatedArticle>
    </>
  )
}
