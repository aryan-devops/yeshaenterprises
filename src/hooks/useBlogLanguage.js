import { useState, useEffect, useCallback } from 'react'
import { DEFAULT_LANGUAGE } from '../utils/languages'

const STORAGE_KEY = 'yesha_blog_language'
const EVENT_NAME = 'yesha-blog-language-change'

function getInitialLanguage() {
  try {
    return sessionStorage.getItem(STORAGE_KEY) || DEFAULT_LANGUAGE
  } catch {
    return DEFAULT_LANGUAGE
  }
}

export default function useBlogLanguage() {
  const [language, setLanguageState] = useState(getInitialLanguage)

  useEffect(() => {
    const handleSync = (event) => {
      if (event.detail && event.detail !== language) {
        setLanguageState(event.detail)
      }
    }
    window.addEventListener(EVENT_NAME, handleSync)
    return () => window.removeEventListener(EVENT_NAME, handleSync)
  }, [language])

  const setLanguage = useCallback((nextLang) => {
    const lang = nextLang || DEFAULT_LANGUAGE
    setLanguageState(lang)
    try {
      sessionStorage.setItem(STORAGE_KEY, lang)
    } catch {
      // Ignore storage errors
    }
    window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: lang }))
  }, [])

  return [language, setLanguage]
}
