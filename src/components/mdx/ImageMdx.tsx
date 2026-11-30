import Image from "next/image"

type ProjectHeroProps = {
  image: string
  githubUrl?: string
  paperUrl?: string
  title: string
  fa: boolean | undefined
}

/**
 * Project image for MDX content. When a GitHub or live-demo link exists, the image is wrapped in
 * a link that shows a call-to-action overlay on hover (GitHub wins when both exist).
 */
export default function ImageMdx({ image, githubUrl, paperUrl, title, fa }: ProjectHeroProps) {
  const href = githubUrl ?? paperUrl
  const label = githubUrl
    ? fa
      ? "مشاهده در گیت‌هاب"
      : "View on GitHub"
    : paperUrl
      ? fa
        ? "مشاهده زنده"
        : "View Live"
      : null

  const img = (
    <Image
      src={image}
      alt={title}
      title={title}
      width={600}
      height={300}
      quality={75}
      className="h-auto w-auto max-w-full"
    />
  )

  // No link available: render the plain image
  if (!href || !label) {
    return <div className="inline-block overflow-hidden rounded-xl">{img}</div>
  }

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${label} – ${title}`}
      className="group relative inline-block overflow-hidden rounded-xl border border-gray-200 shadow-sm transition-shadow duration-300 hover:shadow-xl dark:border-gray-800"
    >
      <span className="block transition-transform duration-500 group-hover:scale-105">{img}</span>

      <span className="absolute inset-0 flex items-center justify-center bg-black/55 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
        <span className="rounded-full border border-white/30 bg-white/10 px-4 py-2 text-sm font-semibold text-white backdrop-blur-sm">
          {label}
        </span>
      </span>
    </a>
  )
}
