"use client"

import Image from "next/image"
import { useState } from "react"
import { FiCpu } from "react-icons/fi"
import { cn } from "@/lib/utils"

interface DevIconProps {
  name: string
  text?: string
  className?: string
  iconClassName?: string
}

/**
 * DevIcon component to display a development technology icon with optional text.
 * If the SVG at `/dev/{name}.svg` fails to load, it falls back to rendering the FiCpu icon.
 * @param name - Name of the technology (used to fetch the corresponding SVG icon).
 * @param text - Optional text to display alongside the icon.
 * @param className - Optional additional CSS classes for the container (or the icon when there is no text).
 * @param iconClassName - Optional additional CSS classes for the icon.
 */
export default function DevIcon({ name, text, className, iconClassName }: DevIconProps) {
  // Remember *which* icon failed, so changing `name` retries the image
  // instead of staying stuck on the fallback.
  const [failedName, setFailedName] = useState<string | null>(null)
  const hasFailed = failedName === name

  // Without text the icon is the only element, so it receives `className` too.
  const iconClasses = cn("size-6 shrink-0", iconClassName, !text && className)

  const icon = hasFailed ? (
    <FiCpu aria-hidden="true" className={iconClasses} />
  ) : (
    <Image
      src={`/dev/${name}.svg`}
      // When text is shown next to the icon, the icon is decorative.
      alt={text ? "" : `${name} icon`}
      width={18}
      height={18}
      style={{ width: 18, height: "auto" }}
      className={iconClasses}
      onError={() => setFailedName(name)}
    />
  )

  if (!text) return icon

  return (
    <div className={cn("flex items-center gap-2", className)}>
      {icon}
      <span className="text-lg font-semibold">{text}</span>
    </div>
  )
}
