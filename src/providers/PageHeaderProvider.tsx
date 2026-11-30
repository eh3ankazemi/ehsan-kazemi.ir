"use client"

import { createContext, ReactNode, useContext, useEffect, useMemo, useState } from "react"

/**
 * Title + subtitle for the currently viewed detail page (blog post, project, or work
 * item), needed to render the mobile header flip. The subtitle's meaning is left up to
 * the caller - e.g. "Jane Doe's Blog · Apr 18, 2025" for a post, "Acme Corp · 2022 - 2024"
 * for a work item.
 */
export interface PageHeaderInfo {
  title: string
  subtitle: string
}

interface PageHeaderContextValue {
  headerInfo: PageHeaderInfo | null
  setHeaderInfo: (info: PageHeaderInfo | null) => void
}

const PageHeaderContext = createContext<PageHeaderContextValue | null>(null)

/**
 * Provides the current detail page's header info (title + subtitle) so that `Header`,
 * which lives outside the page content in the root layout, can render its mobile
 * header flip without needing the page data passed down as props.
 */
export function PageHeaderProvider({ children }: { children: ReactNode }) {
  const [headerInfo, setHeaderInfo] = useState<PageHeaderInfo | null>(null)

  // `setHeaderInfo` is a stable state setter, so the value only changes with `headerInfo`.
  const value = useMemo(() => ({ headerInfo, setHeaderInfo }), [headerInfo])

  return <PageHeaderContext.Provider value={value}>{children}</PageHeaderContext.Provider>
}

/**
 * Hook for reading and updating the current detail page's header info.
 * Must be used within a `PageHeaderProvider`.
 */
export function usePageHeader() {
  const context = useContext(PageHeaderContext)
  if (!context) {
    throw new Error("usePageHeader must be used within a PageHeaderProvider")
  }
  return context
}

/**
 * Registers a detail page's header info while the page is mounted and clears it on unmount,
 * so a stale title never lingers after navigating away.
 * Depends on the two strings, not the object, so passing a fresh `{ title, subtitle }`
 * literal on every render does not cause an update loop.
 *
 * @example useRegisterPageHeader({ title: post.title, subtitle: `${blogName} · ${date}` })
 */
export function useRegisterPageHeader(info: PageHeaderInfo | null) {
  const { setHeaderInfo } = usePageHeader()
  const title = info?.title
  const subtitle = info?.subtitle

  useEffect(() => {
    if (title === undefined || subtitle === undefined) return
    setHeaderInfo({ title, subtitle })
    return () => setHeaderInfo(null)
  }, [title, subtitle, setHeaderInfo])
}
