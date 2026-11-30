"use client"

import BlogPost from "@/components/blog/BlogPost"
import { useTranslation } from "@/hooks/useTranslation"
import type { BlogPostProps } from "@/lib/types"

/**
 * @description Props for the SimilarBlogPosts component.
 */
interface SimilarBlogPostsProps {
  allPosts: BlogPostProps[]
  /** Slug of the post currently being read (prop name kept for backwards compatibility). */
  currentPostPlug: string
  maxPosts?: number
}

/**
 * Jaccard similarity between two posts based on shared tags:
 * |A ∩ B| / |A ∪ B|. More shared tags = higher score.
 */
function computeTagSimilarity(postA: BlogPostProps, postB: BlogPostProps): number {
  const tagsA = new Set(postA.tags || [])
  const tagsB = new Set(postB.tags || [])

  const sharedCount = [...tagsA].filter(tag => tagsB.has(tag)).length
  const totalCount = new Set([...tagsA, ...tagsB]).size

  return totalCount === 0 ? 0 : sharedCount / totalCount
}

export default function SimilarBlogPosts({
  allPosts,
  currentPostPlug,
  maxPosts = 3,
}: SimilarBlogPostsProps) {
  const t = useTranslation()
  const currentPost = allPosts.find(p => p.slug === currentPostPlug)
  if (!currentPost) return null

  const similarPosts = allPosts
    // same language only, never the current post
    .filter(p => p.slug !== currentPostPlug && p.fa === currentPost.fa)
    .map(post => ({ post, score: computeTagSimilarity(currentPost, post) }))
    .filter(item => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, maxPosts)

  if (similarPosts.length === 0) return null

  return (
    <section className="mt-16 border-t border-gray-200 pt-10 dark:border-gray-800">
      <div className="mb-8 flex items-center justify-center gap-3">
        <span aria-hidden className="h-px w-10 bg-accent-500/50" />
        <h2 className="text-xl font-bold text-gray-900 dark:text-white sm:text-2xl">
          {t.post.other_posts}
        </h2>
        <span aria-hidden className="h-px w-10 bg-accent-500/50" />
      </div>

      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {similarPosts.map(({ post }) => (
          <BlogPost
            key={post.slug}
            fa={post.fa}
            slug={post.slug}
            title={post.title}
            summary={post.summary}
            date={post.date}
            tags={post.tags}
            readingTime={post.readingTime}
          />
        ))}
      </div>
    </section>
  )
}
