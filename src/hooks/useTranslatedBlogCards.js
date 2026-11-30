import { useState, useEffect, useCallback } from 'react'
import useBlogLanguage from './useBlogLanguage'
import { DEFAULT_LANGUAGE, isRtlLanguage } from '../utils/languages'
import { translateTexts } from '../utils/translateService'

export default function useTranslatedBlogCards(blogs, { excerptMaxLen = null } = {}) {
  const [language, setLanguage] = useBlogLanguage()
  const [translatedState, setTranslatedState] = useState(null) // { lang, map }
  const [isTranslating, setIsTranslating] = useState(false)
  const [translateError, setTranslateError] = useState(false)
  const [retryTick, setRetryTick] = useState(0)

  useEffect(() => {
    if (!blogs || blogs.length === 0 || language === DEFAULT_LANGUAGE) return

    const controller = new AbortController()
    let active = true

    Promise.resolve().then(() => {
      if (!active) return
      setIsTranslating(true)
      setTranslateError(false)
    })

    const strings = blogs.flatMap((b) => {
      const excerpt = excerptMaxLen && b.excerpt
        ? `${b.excerpt.substring(0, excerptMaxLen)}...`
        : (b.excerpt || '')
      return [b.title || '', excerpt]
    })

    translateTexts(strings, language, controller.signal)
      .then((results) => {
        if (!active) return
        const nextMap = {}
        blogs.forEach((b, i) => {
          nextMap[b.id ?? b.slug ?? i] = {
            title: results[i * 2],
            excerpt: results[i * 2 + 1],
          }
        })
        setTranslatedState({ lang: language, map: nextMap })
        setIsTranslating(false)
      })
      .catch((err) => {
        if (!active || err.name === 'AbortError') return
        setTranslateError(true)
        setIsTranslating(false)
      })

    return () => {
      active = false
      controller.abort()
    }
  }, [blogs, excerptMaxLen, language, retryTick])

  const handleLanguageChange = useCallback(
    (nextLang) => {
      setTranslateError(false)
      if (nextLang === DEFAULT_LANGUAGE) {
        setIsTranslating(false)
      }
      setLanguage(nextLang)
    },
    [setLanguage]
  )

  const retry = useCallback(() => setRetryTick((t) => t + 1), [])

  const activeMap =
    language !== DEFAULT_LANGUAGE && translatedState?.lang === language
      ? translatedState.map
      : null

  const getDisplayBlog = useCallback(
    (blog, index) => {
      const key = blog.id ?? blog.slug ?? index
      const tr = activeMap?.[key]
      const fallbackExcerpt = excerptMaxLen && blog.excerpt
        ? `${blog.excerpt.substring(0, excerptMaxLen)}...`
        : blog.excerpt
      return {
        title: tr ? tr.title : blog.title,
        excerpt: tr ? tr.excerpt : fallbackExcerpt,
      }
    },
    [activeMap, excerptMaxLen]
  )

  return {
    language,
    setLanguage: handleLanguageChange,
    isTranslating,
    translateError,
    retry,
    isRtl: Boolean(activeMap) && isRtlLanguage(language),
    getDisplayBlog,
  }
}
