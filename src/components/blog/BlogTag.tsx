import Link from "next/link"
import { FaTag } from "react-icons/fa"

import { cn } from "@/lib/utils"

/**
 * A small pill that renders a blog tag with an icon and the tag name.
 * @param tag - The name of the tag to display
 * @param href - Optional link to make the tag clickable
 */
export default function BlogTag({ tag, href }: { tag: string; href?: string }) {
  const content = (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium",
        "bg-accent-500/10 text-accent-700 ring-1 ring-inset ring-accent-500/20",
        "dark:bg-accent-500/15 dark:text-accent-300 dark:ring-accent-500/25",
        "transition-colors duration-200",
        href && "cursor-pointer hover:bg-accent-500/20 dark:hover:bg-accent-500/25"
      )}
    >
      <FaTag className="h-2.5 w-2.5 opacity-80" aria-hidden />
      {tag}
    </span>
  )

  return href ? <Link href={href}>{content}</Link> : content
}
