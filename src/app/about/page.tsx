import { Metadata } from "next"
import AboutPage from "@/components/About/AboutPage"
import { siteMetadata } from "@/data/metadata"

const title = "درباره احسان کاظمی؛ برنامه‌نویس فول‌استک و هوش مصنوعی"
const description =
  "با احسان کاظمی، برنامه‌نویس و توسعه‌دهنده وب، بیشتر آشنا شوید. درباره مسیر یادگیری، مهارت‌ها، علایق، تجربه‌ها و اهداف حرفه‌ای من بخوانید."

/**
 * Metadata for SEO. The canonical URL is fixed to "/about" because the page has no
 * pagination, sorting or filter parameters. `absolute` skips the root title template,
 * which would otherwise repeat the author's name after the title.
 */
export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: {
    canonical: "/about",
  },
  keywords: [
    "احسان کاظمی",
    "درباره من",
    "برنامه نویس",
    "توسعه دهنده وب",
    "فول استک",
    "هوش مصنوعی",
    "Next.js",
    "React",
    "TypeScript",
    "Node.js",
    "Portfolio",
    "Web Developer",
    "Software Engineer",
    "Full Stack Developer",
    "AI Developer",
    "Biography",
    "About Ehsan Kazemi",
  ],
  openGraph: {
    title,
    description,
    url: "/about",
    type: "website",
    images: [{ url: siteMetadata.ogImage ?? "/icons/android-chrome-512x512.png" }],
  },
}

export default function About() {
  const jsonLd = JSON.stringify({
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ProfilePage",
        "@id": `${siteMetadata.siteUrl}/about#webpage`,
        url: `${siteMetadata.siteUrl}/about`,
        name: title,
        description,
        inLanguage: ["fa-IR", "en-US"],
        isPartOf: { "@id": `${siteMetadata.siteUrl}/#website` },
        mainEntity: { "@id": `${siteMetadata.siteUrl}/#person` },
      },
      {
        "@type": "Person",
        "@id": `${siteMetadata.siteUrl}/#person`,
        name: siteMetadata.author.name,
        alternateName: ["احسان کاظمی", "Ehsan Kazemi"],
        url: siteMetadata.siteUrl,
        image: "https://avatars.githubusercontent.com/u/101516269?v=4",
        jobTitle: "AI Engineer and Full-Stack Developer",
        description,
        knowsLanguage: ["Persian", "English"],
        sameAs: siteMetadata.sameAs,
        mainEntityOfPage: `${siteMetadata.siteUrl}/about`,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "خانه", item: siteMetadata.siteUrl },
          {
            "@type": "ListItem",
            position: 2,
            name: "درباره من",
            item: `${siteMetadata.siteUrl}/about`,
          },
        ],
      },
    ],
  }).replace(/</g, "\\u003c")

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      <AboutPage />
    </>
  )
}
