"use client"

import Image from "next/image"
import { useCallback, useEffect, useState } from "react"
import { FaChevronLeft, FaChevronRight } from "react-icons/fa"

import { Carousel, CarouselApi, CarouselContent, CarouselItem } from "@/components/ui/carousel"
import { useTranslation } from "@/hooks/useTranslation"
import { cn } from "@/lib/utils"

interface ProjectImageCarouselProps {
  images: { src: string; alt: string }[]
}

const controlButtonClass = cn(
  "flex h-8 w-8 cursor-pointer items-center justify-center rounded-full",
  "border border-gray-200 bg-white text-gray-600",
  "dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300",
  "transition-colors duration-200 hover:border-accent-500 hover:text-accent-600 dark:hover:text-accent-400",
  "focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500"
)

/**
 * Image carousel with previous/next buttons and pill indicators
 * (or a "current / total" counter when there are more than 8 images).
 * Slide direction and arrow icons follow the page direction (RTL / LTR).
 * @param images - Image objects with `src` and `alt`.
 */
export default function ProjectImageCarousel({ images }: ProjectImageCarouselProps) {
  const t = useTranslation()
  const [api, setApi] = useState<CarouselApi>()
  const [current, setCurrent] = useState(0)

  const onSelect = useCallback(() => {
    if (!api) return
    setCurrent(api.selectedScrollSnap())
  }, [api])

  useEffect(() => {
    if (!api) return

    onSelect()
    api.on("select", onSelect)

    return () => {
      api.off("select", onSelect)
    }
  }, [api, onSelect])

  if (images.length === 0) return null

  // In RTL, "previous" is on the right, so the arrows swap
  const PrevIcon = t.isRTL ? FaChevronRight : FaChevronLeft
  const NextIcon = t.isRTL ? FaChevronLeft : FaChevronRight

  return (
    <div className="mx-auto mb-8 w-full max-w-4xl">
      <Carousel
        opts={{ align: "start", loop: true, direction: t.isRTL ? "rtl" : "ltr" }}
        className="w-full"
        setApi={setApi}
      >
        <CarouselContent>
          {images.map((image, index) => (
            <CarouselItem key={image.src}>
              <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-gray-200 bg-gray-100 dark:border-gray-800 dark:bg-gray-900">
                <Image
                  src={image.src}
                  alt={image.alt}
                  fill
                  sizes="(max-width: 896px) 100vw, 896px"
                  className="select-none object-contain"
                  priority={index === 0}
                />
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>

      {images.length > 1 && (
        <div className="mt-4 flex items-center justify-center gap-4">
          <button
            type="button"
            onClick={() => api?.scrollPrev()}
            className={controlButtonClass}
            aria-label="Previous slide"
          >
            <PrevIcon className="h-3 w-3" aria-hidden />
          </button>

          {images.length <= 8 ? (
            <div className="flex items-center gap-2">
              {images.map((image, index) => (
                <button
                  key={image.src}
                  type="button"
                  onClick={() => api?.scrollTo(index)}
                  aria-label={`Go to slide ${index + 1}`}
                  aria-current={index === current}
                  className={cn(
                    "h-2 cursor-pointer rounded-full transition-all duration-300",
                    index === current
                      ? "w-8 bg-accent-500"
                      : "w-2 bg-gray-300 hover:bg-gray-400 dark:bg-gray-700 dark:hover:bg-gray-600"
                  )}
                />
              ))}
            </div>
          ) : (
            <span className="min-w-12 text-center text-sm tabular-nums text-gray-500 dark:text-gray-400">
              {current + 1} / {images.length}
            </span>
          )}

          <button
            type="button"
            onClick={() => api?.scrollNext()}
            className={controlButtonClass}
            aria-label="Next slide"
          >
            <NextIcon className="h-3 w-3" aria-hidden />
          </button>
        </div>
      )}
    </div>
  )
}
