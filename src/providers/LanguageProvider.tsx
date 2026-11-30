"use client"

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react"
import { isLanguage, type Language } from "@/lib/locale"

const LANGUAGE_STORAGE_KEY = "language"

type LanguageContextType = {
  language: Language
  setLanguage: (lang: Language) => void
  loaded: boolean
}

const LanguageContext = createContext<LanguageContextType | null>(null)

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  // Persian is the default; the server always renders it.
  const [language, setLanguageState] = useState<Language>("fa")
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(LANGUAGE_STORAGE_KEY)
      // To follow the browser language on a first visit instead, check
      // `window.navigator.language.startsWith("en")` here when nothing is saved.
      if (isLanguage(saved)) setLanguageState(saved)
    } catch {
      // Storage can be blocked (private mode, strict privacy settings): keep the default.
    }

    setLoaded(true)
  }, [])

  // Stable identity, so effects that depend on it (e.g. UrlCheckerProvider) do not re-run on every render.
  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang)
    try {
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, lang)
    } catch {
      // The language still changes for this session.
    }
  }, [])

  const value = useMemo(() => ({ language, setLanguage, loaded }), [language, setLanguage, loaded])

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

export function useLanguage() {
  const context = useContext(LanguageContext)

  if (!context) {
    throw new Error("useLanguage must be used inside LanguageProvider")
  }

  return context
}
