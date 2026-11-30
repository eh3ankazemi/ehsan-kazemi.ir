export type Language = "en" | "fa"

/** Suffix that marks the Persian translation of a blog / project / work MDX file. */
export const PERSIAN_SUFFIX = ".Persian"

const LOCALIZED_CONTENT_PATH = /^\/(?:blog|projects|work)\/[^/]+$/

export function isLanguage(value: unknown): value is Language {
  return value === "en" || value === "fa"
}

/** Text direction used by each language. */
export function getDirection(language: Language): "rtl" | "ltr" {
  return language === "fa" ? "rtl" : "ltr"
}

/** True when a slug or path ends with the Persian suffix. */
export function hasPersianSuffix(value: string): boolean {
  return value.endsWith(PERSIAN_SUFFIX)
}

/** Removes the Persian suffix from a slug or path (no-op when it is absent). */
export function stripPersianSuffix(value: string): string {
  return hasPersianSuffix(value) ? value.slice(0, -PERSIAN_SUFFIX.length) : value
}

export function isLocalizedContentPath(pathname: string): boolean {
  return LOCALIZED_CONTENT_PATH.test(pathname)
}

/**
 * Returns the language a detail-page URL is written in,
 * or null when the route has no paired MDX translation.
 */
export function languageForPath(pathname: string): Language | null {
  if (!isLocalizedContentPath(pathname)) return null
  return hasPersianSuffix(pathname) ? "fa" : "en"
}

/**
 * Returns the translated detail-page path, or null when the route has no paired MDX page.
 */
export function localizedContentPath(pathname: string, language: Language): string | null {
  if (!isLocalizedContentPath(pathname)) return null

  if (language === "fa") {
    return hasPersianSuffix(pathname) ? pathname : `${pathname}${PERSIAN_SUFFIX}`
  }

  return stripPersianSuffix(pathname)
}
