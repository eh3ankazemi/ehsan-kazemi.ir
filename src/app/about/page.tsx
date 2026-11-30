import { Metadata } from "next"
import AboutPage from "@/components/About/AboutPage"

const title = "درباره من | احسان کاظمی"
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
  },
}

export default function About() {
  return <AboutPage />
}
