"use client"

import { motion, useReducedMotion } from "framer-motion"
import { ReactNode } from "react"

type AnimatedArticleProps = {
  children: ReactNode
  lang?: "en" | "fa"
  dir?: "ltr" | "rtl"
}

/**
 * AnimatedArticle component that wraps around an article element and applies a fade-in animation.
 * Uses logical alignment (`text-start`) so Persian articles are not forced to the left,
 * and skips the movement for people who prefer reduced motion.
 * @param children - The content of the article.
 * @constructor
 */
export default function AnimatedArticle({ children, lang, dir }: AnimatedArticleProps) {
  const reduceMotion = useReducedMotion()

  return (
    <motion.article
      lang={lang}
      dir={dir}
      initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="mx-auto flex w-full max-w-4xl flex-col items-center justify-center px-4 text-start"
    >
      {children}
    </motion.article>
  )
}
