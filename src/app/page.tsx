import HomeContent from "@/components/home/HomeContent"
import { footerConfig } from "@/data/content"
import { siteMetadata } from "@/data/metadata"
import { getAllBlogPosts, getAllProjects, getAllWorkItems } from "@/lib/mdx"
import type { Metadata } from "next"

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
}

const AUTHOR_ALIASES = ["احسان کاظمی", "Ehsan Kazemi"]

/** Main sections of the site, used for the navigation ItemList in the JSON-LD graph. */
const NAV_ITEMS = [
  { name: "About Ehsan Kazemi", path: "/about" },
  { name: "Work experience", path: "/work" },
  { name: "Projects", path: "/projects" },
  { name: "Technical blog", path: "/blog" },
]

/** Builds a schema.org `@id` such as "https://example.com/#person". */
const schemaId = (fragment: string) => `${siteMetadata.siteUrl}/#${fragment}`

/**
 * Builds the schema.org graph describing the site and its author (WebSite, ItemList,
 * ProfilePage and Person). The "sameAs" property links to social profiles, which helps
 * search engines understand the author's online presence.
 */
function buildJsonLd(sameAs: string[]) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": schemaId("website"),
        url: siteMetadata.siteUrl,
        name: siteMetadata.author.name,
        alternateName: [siteMetadata.title, ...AUTHOR_ALIASES],
        description: siteMetadata.description,
        inLanguage: ["fa-IR", "en-US"],
        publisher: { "@id": schemaId("person") },
        hasPart: { "@id": schemaId("navigation") },
        potentialAction: {
          "@type": "SearchAction",
          target: `${siteMetadata.siteUrl}/?q={search_term_string}`,
          "query-input": "required name=search_term_string",
        },
      },
      {
        "@type": "ItemList",
        "@id": schemaId("navigation"),
        name: "Ehsan Kazemi site navigation",
        itemListElement: NAV_ITEMS.map((item, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: item.name,
          url: `${siteMetadata.siteUrl}${item.path}`,
        })),
      },
      {
        "@type": "ProfilePage",
        "@id": schemaId("profile"),
        url: siteMetadata.siteUrl,
        name: siteMetadata.title,
        isPartOf: { "@id": schemaId("website") },
        mainEntity: { "@id": schemaId("person") },
        inLanguage: ["fa-IR", "en-US"],
      },
      {
        "@type": "Person",
        "@id": schemaId("person"),
        name: siteMetadata.author.name,
        url: siteMetadata.siteUrl,
        email: "hello@ehsan-kazemi.ir",
        description: siteMetadata.description,
        jobTitle: "AI Engineer, Full-Stack Developer",
        alternateName: AUTHOR_ALIASES,
        knowsLanguage: ["en", "fa"],
        sameAs,
        mainEntityOfPage: `${siteMetadata.siteUrl}/`,
        hasOccupation: {
          "@type": "Occupation",
          name: "AI Engineer & Full-Stack Developer",
        },
      },
    ],
  }
}

/**
 * Home component that serves as the main landing page for the portfolio.
 * This is accessed at the root URL ("/") of the application.
 * This is a server component wrapper that fetches data and passes it to the client HomeContent component.
 * It also embeds JSON-LD structured data (see `buildJsonLd`) in a script tag for SEO.
 */
export default async function Home() {
  const [blog, work, projects] = await Promise.all([
    getAllBlogPosts(),
    getAllWorkItems(),
    getAllProjects(),
  ])

  const sameAs = Object.values(footerConfig.socialLinks).filter(url => /^https?:\/\//.test(url))

  // Escape "<" so the JSON can never close the script tag early.
  const jsonLd = JSON.stringify(buildJsonLd(sameAs)).replace(/</g, "\\u003c")

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      <HomeContent blog={blog} work={work} projects={projects} />
    </>
  )
}
