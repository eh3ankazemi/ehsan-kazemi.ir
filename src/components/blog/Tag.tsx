"use client"

import { FaTag } from "react-icons/fa"

import { useTranslation } from "@/hooks/useTranslation"

import BackToPageButton from "../BackToPageButton"
import BlogPost from "./BlogPost"
import type { BlogPostProps } from "@/lib/types"

interface TagProps {
  Posts: BlogPostProps[]
  decodedTag: string
}

export default function Tag({ Posts, decodedTag }: TagProps) {
  const t = useTranslation()
  const posts = Posts.filter(postItem => postItem.fa === t.isRTL)
  const count = posts.length

  // "s" plural suffix only makes sense for English
  const countLabel = `${count.toLocaleString(t.isRTL ? "fa-IR" : "en-US")} ${t.post.post}${
    !t.isRTL && count !== 1 ? "s" : ""
  }`

  return (
    <div className="mx-auto flex max-w-4xl flex-col px-4 py-2">
      <BackToPageButton pageUrl="/blog" />

      {/* Header */}
      <div className="mb-8 flex flex-wrap items-center gap-4">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-accent-500/10 text-accent-600 ring-1 ring-inset ring-accent-500/20 dark:text-accent-400">
          <FaTag className="h-5 w-5" aria-hidden />
        </span>

        <div className="min-w-0">
          <p className="text-sm text-gray-500 dark:text-gray-400">{t.post.tagged}</p>
          <h1 className="truncate text-2xl font-bold leading-tight text-gray-900 dark:text-white">
            &ldquo;{decodedTag}&rdquo;
          </h1>
        </div>

        <span className="ms-auto rounded-full border border-gray-200 px-3 py-1 text-sm font-medium text-gray-600 dark:border-gray-800 dark:text-gray-400">
          {countLabel}
        </span>
      </div>

      {count > 0 ? (
        <div className="grid grid-cols-1 gap-5">
          {posts.map(post => (
            <BlogPost key={post.slug} {...post} />
          ))}
        </div>
      ) : (
        <p className="rounded-2xl border border-dashed border-gray-300 px-6 py-12 text-center text-gray-600 dark:border-gray-700 dark:text-gray-400">
          {t.filter.noBlogTitle}
        </p>
      )}
    </div>
  )
}
