import Link from "next/link"
import { FaCodeBranch } from "react-icons/fa"

import { footerConfig, socialIconMap } from "@/data/content"
import { cn } from "@/lib/utils"

import packageJson from "../../../package.json"
import Rights from "./rights"

/**
 * Round social media buttons
 */
function SocialLinks() {
  return (
    <>
      {Object.entries(footerConfig.socialLinks)
        .filter(([, url]) => url && url.trim() !== "")
        .map(([platform, url]) => {
          const platformKey = platform as keyof typeof socialIconMap
          const { icon: Icon, label, hoverClass } = socialIconMap[platformKey]

          const isEmail = platform === "email"
          const href = isEmail && !url.startsWith("mailto:") ? `mailto:${url}` : url

          return (
            <Link
              key={label}
              href={href}
              aria-label={label}
              title={label}
              {...(isEmail ? {} : { target: "_blank", rel: "noopener noreferrer" })}
              className={cn(
                "group flex h-10 w-10 items-center justify-center rounded-full",
                "border border-gray-200 bg-white text-gray-600 shadow-sm",
                "dark:border-gray-800 dark:bg-gray-900 dark:text-gray-400",
                "transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md active:scale-95",
                "focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-black",
                hoverClass
              )}
            >
              <Icon className="h-[18px] w-[18px] transition-transform duration-300 group-hover:scale-110" />
            </Link>
          )
        })}
    </>
  )
}

export default function Footer() {
  return (
    <footer
      id="footerPortfolio"
      className={cn(
        "relative mt-16 px-4 pb-8 pt-10 text-center text-sm",
        "border-t border-gray-200 dark:border-gray-900",
        "bg-zinc-50/80 text-gray-600 backdrop-blur-sm dark:bg-zinc-950/80 dark:text-gray-400"
      )}
    >
      {/* Soft accent line on top of the footer */}
      <div
        aria-hidden
        className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-accent-500/40 to-transparent"
      />

      {/* Social links */}
      <div className="mb-6 flex flex-wrap justify-center gap-3">
        <SocialLinks />
      </div>

      {/* Copyright */}
      <Rights />

      {/* Version & attribution */}
      <div className="flex flex-col items-center justify-center gap-2 font-mono text-xs text-gray-500 sm:flex-row sm:gap-3">
        <Link
          href={`https://github.com/eh3ankazemi/ehsan-kazemi.ir/releases/tag/v${packageJson.version}`}
          rel="noopener noreferrer"
          target="_blank"
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full px-3 py-1",
            "border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900",
            "transition-colors duration-200",
            "hover:border-accent-500/60 hover:bg-accent-500/10"
          )}
        >
          <FaCodeBranch className="h-3 w-3" aria-hidden />
          <span className="font-semibold text-accent-600 dark:text-accent-400">
            v{packageJson.version}
          </span>
        </Link>

        <span>
          built by{" "}
          <Link
            href="https://github.com/eh3ankazemi"
            rel="noopener noreferrer"
            target="_blank"
            className="font-semibold transition-colors duration-200 hover:text-accent-500 dark:hover:text-accent-400"
          >
            @eh3ankazemi
          </Link>
        </span>
      </div>
    </footer>
  )
}
