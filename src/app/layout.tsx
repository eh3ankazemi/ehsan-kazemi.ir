import "./globals.css"
import { Gabarito, Vazirmatn } from "next/font/google"
import { ThemeProvider } from "next-themes"
import React, { ReactNode } from "react"

import Footer from "@/components/footer/Footer"
import Header from "@/components/header/Header"
import { siteMetadata } from "@/data/metadata"
import { cn } from "@/lib/utils"
import { AccentThemeProvider } from "@/providers/AccentThemeProvider"
import ClientProviders from "@/providers/ClientProviders"
import { LanguageProvider } from "@/providers/LanguageProvider"
import { PageHeaderProvider } from "@/providers/PageHeaderProvider"
import type { Viewport } from "next"

/**
 * Fonts. `display: "swap"` shows fallback text immediately instead of
 * hiding it while the font file downloads.
 */
const gabarito = Gabarito({
  subsets: ["latin"],
  variable: "--font-gabarito",
  display: "swap",
})

const vazirmatn = Vazirmatn({
  subsets: ["arabic"],
  variable: "--font-vazirmatn",
  display: "swap",
})

/**
 * Viewport configuration for optimal mobile experience.
 * The theme colors match the page background so the mobile browser chrome blends in.
 */
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f8fafc" },
    { media: "(prefers-color-scheme: dark)", color: "#020817" },
  ],
}

/**
 * Metadata for the application, including SEO and social media sharing information.
 *
 * IMPORTANT: To customize this metadata for your own portfolio,
 * edit the file: src/data/metadata.ts
 */
export { metadata } from "@/data/metadata"

/**
 * RootLayout wraps the entire application: global styles, fonts, providers, header and footer.
 * The page background (a single soft accent glow) lives in globals.css.
 * @param children - The child components to be rendered within the layout.
 */
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fa" dir="rtl" data-theme={siteMetadata.theme} suppressHydrationWarning>
      <body
        className={`antialiased flex flex-col min-h-dvh transition-colors overscroll-none ${gabarito.variable} ${vazirmatn.variable}`}
        suppressHydrationWarning
      >
        <ThemeProvider attribute="class" defaultTheme="system">
          <AccentThemeProvider>
            <LanguageProvider>
              <ClientProviders>
                <PageHeaderProvider>
                  {/* Keyboard users can jump straight past the header */}
                  <a
                    href="#main-content"
                    className={cn(
                      "sr-only print:hidden",
                      "focus:not-sr-only focus:fixed focus:inset-s-4 focus:top-4 focus:z-100",
                      "focus:rounded-lg focus:bg-accent-600 focus:px-4 focus:py-2",
                      "focus:text-sm focus:font-semibold focus:text-white focus:shadow-lg",
                      "focus:outline-none focus:ring-2 focus:ring-accent-400 focus:ring-offset-2"
                    )}
                  >
                    پرش به محتوا · Skip to content
                  </a>

                  {/* Decorative dot-grid background */}
                  <div
                    aria-hidden="true"
                    className={cn(
                      "pointer-events-none fixed inset-0 -z-10",
                      "bg-[radial-gradient(circle,#d1d5db_1px,transparent_1px)]",
                      "dark:bg-[radial-gradient(circle,#3f3f46_1px,transparent_1px)]",
                      "bg-size-[30px_30px]",
                      "mask-[radial-gradient(ellipse_50%_50%_at_50%_50%,#000_60%,transparent_100%)]"
                    )}
                  />
                  <Header />
                  <main
                    id="main-content"
                    tabIndex={-1}
                    className="container mx-auto grow px-4 py-8 outline-none sm:px-6 sm:py-10"
                  >
                    {children}
                  </main>
                  <Footer />
                </PageHeaderProvider>
              </ClientProviders>
            </LanguageProvider>
          </AccentThemeProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
