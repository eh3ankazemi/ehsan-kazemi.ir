import { siteMetadata } from "@/data/metadata"
import { PERSIAN_SUFFIX, stripPersianSuffix } from "@/lib/locale"
import type { Metadata } from "next"

type ContentSection = "blog" | "projects" | "work"

type ArticleMetadataInput = {
  section: ContentSection
  slug: string
  isPersian: boolean
  title: string
  description: string
  publishedTime?: string
  tags?: string[]
}

/**
 * Returns canonical and alternate-language URLs for paired MDX content.
 * Persian translations use the `.Persian` filename suffix; URLs stay aligned with it.
 */
export function contentAlternates(section: ContentSection, slug: string, isPersian: boolean) {
  const baseSlug = stripPersianSuffix(slug)
  const englishPath = `/${section}/${encodeURIComponent(baseSlug)}`
  const persianPath = `/${section}/${encodeURIComponent(`${baseSlug}${PERSIAN_SUFFIX}`)}`

  return {
    canonical: isPersian ? persianPath : englishPath,
    languages: {
      en: englishPath,
      fa: persianPath,
      "x-default": persianPath,
    },
  }
}

/** Builds consistent, crawlable metadata for individual MDX content pages. */
export function createArticleMetadata({
  section,
  slug,
  isPersian,
  title,
  description,
  publishedTime,
  tags,
}: ArticleMetadataInput): Metadata {
  const alternates = contentAlternates(section, slug, isPersian)
  const titleSuffix =
    section === "projects" ? (isPersian ? "پروژه نرم‌افزاری" : "Software Project") : undefined
  const pageTitle = [title, titleSuffix, siteMetadata.author.name].filter(Boolean).join(" | ")

  return {
    // The root layout already has `title.template = "%s | <author>"`. Passing a plain string
    // here made browser tabs read "Title | Author | Author"; `absolute` skips the template
    // because pageTitle already contains the author name.
    title: { absolute: pageTitle },
    description,
    alternates,
    openGraph: {
      type: section === "work" || section === "projects" ? "website" : "article",
      title: pageTitle,
      description,
      url: alternates.canonical,
      siteName: siteMetadata.author.name,
      locale: isPersian ? "fa_IR" : "en_US",
      alternateLocale: isPersian ? ["en_US"] : ["fa_IR"],
      images: [{ url: siteMetadata.ogImage ?? "/icons/android-chrome-512x512.png" }],
      authors: [siteMetadata.author.name],
      ...(publishedTime && { publishedTime }),
      ...(tags && tags.length > 0 && { tags }),
    },
    twitter: {
      card: "summary_large_image",
      title: pageTitle,
      description,
      creator: siteMetadata.social.twitter,
    },
  }
}
