import { techToIcon } from "@/lib/devIcons"
import { cn } from "@/lib/utils"

interface TechBadgeProps {
  techName: string
  variant?: "default" | "small"
}

/**
 * Badge for a technology-stack item, with its icon.
 * Supports two variants: default and small.
 */
export default function TechBadge({ techName, variant = "default" }: TechBadgeProps) {
  const isSmall = variant === "small"

  return (
    <div
      className={cn(
        "flex w-fit items-center whitespace-nowrap rounded-full font-medium",
        "border border-gray-200 bg-gray-50 text-gray-700",
        "dark:border-gray-700/70 dark:bg-gray-800/70 dark:text-gray-200",
        "transition-colors duration-200",
        "hover:border-accent-400/60 hover:bg-accent-50 dark:hover:bg-accent-500/10",
        isSmall ? "gap-1.5 px-2 py-0.5 text-xs" : "gap-2 px-3 py-1 text-sm"
      )}
    >
      {techToIcon(techName, isSmall ? "size-4" : undefined)}
      <span>{techName}</span>
    </div>
  )
}
