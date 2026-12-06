"use client"

import { motion, MotionConfig } from "framer-motion"
import Link from "next/link"
import { FaArrowLeft, FaArrowRight } from "react-icons/fa"

import {
  fadeUpVariants,
  staggerContainerVariants,
  staggerItemVariants,
} from "@/components/home/animations"
import BlogPreview from "@/components/home/BlogPreview"
import ProjectsPreview from "@/components/home/ProjectsPreview"
import QuickFacts from "@/components/home/QuickFacts"
import WorkPreview from "@/components/home/WorkPreview"
import { useTranslation } from "@/hooks/useTranslation"
import type { BlogPostProps, ProjectProps, WorkItemProps } from "@/lib/types"

interface HomeContentProps {
  blog: BlogPostProps[]
  work: WorkItemProps[]
  projects: ProjectProps[]
}

const SKILLS = ["Backend", "Frontend", "Android", "Deep Learning", "ML"]

/** Visitor counter image. Change the `theme` query param to switch its look. */
const VISITOR_COUNTER_URL =
  "https://count.getloli.com/@ehsan?theme=rule34&padding=5&offset=0&align=center&scale=1.0&pixelated=1&darkmode=auto"

/**
 * Home page: hero, quick facts, previews of work, projects and blog posts, and a visitor counter.
 * @param blog - Blog posts for the blog preview.
 * @param work - Work experience items for the work preview.
 * @param projects - Projects for the projects preview.
 */
export default function HomeContent({ blog, work, projects }: HomeContentProps) {
  const t = useTranslation()
  const workItemsLangToShow = work.filter(item => item.fa === t.isRTL)
  const projectsItemsLangToShow = projects.filter(item => item.fa === t.isRTL)
  const blogItemsLangToShow = blog.filter(item => item.fa === t.isRTL)

  const Arrow = t.isRTL ? FaArrowLeft : FaArrowRight

  return (
    <MotionConfig reducedMotion="user">
      <section className="relative mx-auto max-w-4xl px-4 pb-24 pt-6 sm:px-5 sm:pt-8">
        <div className="home pointer-events-none absolute inset-x-0 top-0 -z-10 h-140" />

        {/* Hero */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={fadeUpVariants}
          className="relative mx-auto max-w-3xl pt-6 text-center sm:pt-12"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
            </span>
            Available for freelance work
          </div>

          {/* Persian needs normal letter-spacing and taller line-height than Latin display text */}
          <h1 className="mt-6 text-balance text-4xl font-extrabold leading-[1.1] tracking-tight text-slate-900 dark:text-white sm:text-5xl lg:text-6xl rtl:leading-[1.4] rtl:tracking-normal">
            <span className="block">
              {t.home.title}
              <motion.span
                initial={{ rotate: 0 }}
                animate={{ rotate: [0, 14, -8, 14, -4, 10, 0] }}
                transition={{ duration: 1.5, delay: 0.5, ease: "easeInOut" }}
                className="ms-2 inline-block origin-[70%_70%] align-middle"
              >
                👋
              </motion.span>
            </span>
            <span className="mt-1 block text-accent-600 dark:text-accent-400">
              {t.about.freelancer}
            </span>
          </h1>

          <p className="mt-5 text-sm font-medium text-slate-500 dark:text-slate-400 sm:text-base">
            Ehsan Kazemi | AI Engineer &amp; Full-Stack Developer
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-2 text-xs sm:text-sm">
            {SKILLS.map(item => (
              <span
                key={item}
                className="rounded-full border border-slate-200 bg-white/70 px-3 py-1.5 text-slate-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-200"
              >
                {item}
              </span>
            ))}
          </div>

          <motion.div
            initial="hidden"
            animate="visible"
            variants={staggerContainerVariants}
            className="mx-auto mt-8 max-w-2xl space-y-4"
          >
            {t.homeIntro.introParagraphs.map((paragraph, index) => (
              <motion.p
                key={index}
                variants={staggerItemVariants}
                className="text-start text-base leading-8 text-slate-600 dark:text-slate-300 sm:text-center sm:text-lg"
              >
                {paragraph}
              </motion.p>
            ))}
          </motion.div>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/projects"
              className="group inline-flex items-center gap-2 rounded-full bg-accent-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-accent-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-black"
            >
              {t.navigation.projects}
              <Arrow
                className={`h-3 w-3 transition-transform duration-300 ${
                  t.isRTL ? "group-hover:-translate-x-1" : "group-hover:translate-x-1"
                }`}
                aria-hidden
              />
            </Link>
            <Link
              href="/about"
              className="inline-flex items-center rounded-full border border-slate-300 px-6 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 focus-visible:ring-offset-2 dark:border-white/15 dark:text-slate-200 dark:hover:bg-white/5 dark:focus-visible:ring-offset-black"
            >
              {t.navigation.about}
            </Link>
          </div>
        </motion.div>

        <div className="mt-20">
          <QuickFacts />
        </div>
        <WorkPreview work={workItemsLangToShow} />
        <ProjectsPreview projects={projectsItemsLangToShow} />
        <BlogPreview blog={blogItemsLangToShow} />

        {/* Visitor counter (plain <img>: it is a remote SVG that increments on each load) */}
        <div className="mt-16 flex justify-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={VISITOR_COUNTER_URL}
            alt="Visitor counter"
            loading="lazy"
            decoding="async"
            className="h-auto max-w-full"
          />
        </div>
      </section>
    </MotionConfig>
  )
}
