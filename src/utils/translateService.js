import { DEFAULT_LANGUAGE } from './languages.js'

const STORAGE_PREFIX = 'yesha_blog_tr_v1:'
const MEMORY_CACHE = new Map()
const MAX_BATCH_ENCODED_LEN = 1600
const MAX_BATCH_ITEMS = 12
const CONCURRENCY = 4

function getCacheKey(lang, text) {
  return `${lang}:${text}`
}

function readCache(lang, text) {
  const key = getCacheKey(lang, text)
  if (MEMORY_CACHE.has(key)) {
    return MEMORY_CACHE.get(key)
  }
  try {
    const stored = sessionStorage.getItem(STORAGE_PREFIX + key)
    if (stored !== null) {
      MEMORY_CACHE.set(key, stored)
      return stored
    }
  } catch {
    // Ignore storage access errors (private browsing / disabled storage)
  }
  return null
}

function writeCache(lang, text, translated) {
  const key = getCacheKey(lang, text)
  MEMORY_CACHE.set(key, translated)
  try {
    sessionStorage.setItem(STORAGE_PREFIX + key, translated)
  } catch {
    // Ignore storage quota errors
  }
}

async function fetchGoogleTranslate(text, targetLang, signal) {
  const url =
    `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${encodeURIComponent(targetLang)}&dt=t&q=${encodeURIComponent(text)}`
  const res = await fetch(url, { signal })
  if (!res.ok) {
    throw new Error(`Google Translate HTTP ${res.status}`)
  }
  const data = await res.json()
  if (!Array.isArray(data) || !Array.isArray(data[0])) {
    throw new Error('Unexpected translation response')
  }
  return data[0].map(segment => (Array.isArray(segment) && segment[0] ? segment[0] : '')).join('')
}

async function fetchMyMemoryTranslate(text, targetLang, signal) {
  const url =
    `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=en|${encodeURIComponent(targetLang)}`
  const res = await fetch(url, { signal })
  if (!res.ok) {
    throw new Error(`MyMemory HTTP ${res.status}`)
  }
  const data = await res.json()
  if (data?.responseStatus !== 200 || !data?.responseData?.translatedText) {
    throw new Error('MyMemory translation unavailable')
  }
  return data.responseData.translatedText
}

async function translateSingle(text, targetLang, signal) {
  const cached = readCache(targetLang, text)
  if (cached !== null) return cached

  try {
    const translated = await fetchGoogleTranslate(text, targetLang, signal)
    writeCache(targetLang, text, translated)
    return translated
  } catch (err) {
    if (err.name === 'AbortError') throw err
    if (text.length <= 450) {
      const fallback = await fetchMyMemoryTranslate(text, targetLang, signal)
      writeCache(targetLang, text, fallback)
      return fallback
    }
    throw err
  }
}

async function runWithConcurrency(tasks, limit, signal) {
  let index = 0
  const results = new Array(tasks.length)

  async function worker() {
    while (index < tasks.length) {
      if (signal?.aborted) {
        throw new DOMException('Aborted', 'AbortError')
      }
      const current = index++
      results[current] = await tasks[current]()
    }
  }

  const workers = Array.from({ length: Math.min(limit, tasks.length) }, () => worker())
  await Promise.all(workers)
  return results
}

function buildBatches(strings) {
  const batches = []
  let currentBatch = []
  let currentEncodedLen = 0

  for (const str of strings) {
    const encodedLen = encodeURIComponent(str).length + 3 // account for %0A separator
    if (
      currentBatch.length > 0 &&
      (currentEncodedLen + encodedLen > MAX_BATCH_ENCODED_LEN || currentBatch.length >= MAX_BATCH_ITEMS)
    ) {
      batches.push(currentBatch)
      currentBatch = []
      currentEncodedLen = 0
    }

    if (encodedLen > MAX_BATCH_ENCODED_LEN) {
      // Oversized single block goes into its own batch
      batches.push([str])
    } else {
      currentBatch.push(str)
      currentEncodedLen += encodedLen
    }
  }

  if (currentBatch.length > 0) {
    batches.push(currentBatch)
  }

  return batches
}

export async function translateTexts(texts, targetLang, signal) {
  if (!targetLang || targetLang === DEFAULT_LANGUAGE) {
    return texts
  }

  const normalizedUnique = []
  const seen = new Set()

  for (const raw of texts) {
    if (!raw || typeof raw !== 'string') continue
    const clean = raw.replace(/\s+/g, ' ').trim()
    if (!clean || /^https?:\/\/\S+$/i.test(clean)) continue
    if (!seen.has(clean) && readCache(targetLang, clean) === null) {
      seen.add(clean)
      normalizedUnique.push(clean)
    }
  }

  if (normalizedUnique.length > 0) {
    const batches = buildBatches(normalizedUnique)

    const batchTasks = batches.map(batch => async () => {
      if (batch.length === 1) {
        await translateSingle(batch[0], targetLang, signal)
        return
      }

      const joined = batch.join('\n')
      try {
        const translatedJoined = await fetchGoogleTranslate(joined, targetLang, signal)
        const parts = translatedJoined.split('\n')

        if (parts.length === batch.length) {
          for (let i = 0; i < batch.length; i++) {
            writeCache(targetLang, batch[i], parts[i].trim() || batch[i])
          }
          return
        }
      } catch (err) {
        if (err.name === 'AbortError') throw err
      }

      // Fallback to 1-by-1 translation for this batch if newline count didn't match or batch failed
      const itemTasks = batch.map(item => () => translateSingle(item, targetLang, signal))
      await runWithConcurrency(itemTasks, CONCURRENCY, signal)
    })

    await runWithConcurrency(batchTasks, CONCURRENCY, signal)
  }

  return texts.map(raw => {
    if (!raw || typeof raw !== 'string') return raw
    const clean = raw.replace(/\s+/g, ' ').trim()
    if (!clean || /^https?:\/\/\S+$/i.test(clean)) return raw
    const leading = /^\s/.test(raw) ? ' ' : ''
    const trailing = /\s$/.test(raw) ? ' ' : ''
    const translated = readCache(targetLang, clean)
    return translated !== null ? `${leading}${translated}${trailing}` : raw
  })
}

const SKIPPED_TAGS = new Set(['SCRIPT', 'STYLE', 'CODE', 'PRE', 'NOSCRIPT', 'TEXTAREA'])

function extractHtmlTextNodes(html) {
  if (!html) return { doc: null, nodes: [] }
  const parser = new DOMParser()
  const doc = parser.parseFromString(html, 'text/html')
  const walker = doc.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT)
  const nodes = []

  let currentNode = walker.nextNode()
  while (currentNode) {
    const parentTag = currentNode.parentElement?.tagName
    const val = currentNode.nodeValue
    if (
      parentTag &&
      !SKIPPED_TAGS.has(parentTag) &&
      val &&
      val.trim().length > 0 &&
      !/^https?:\/\/\S+$/i.test(val.trim())
    ) {
      nodes.push(currentNode)
    }
    currentNode = walker.nextNode()
  }

  return { doc, nodes }
}

export async function translateBlogPost(blog, faqs, targetLang, signal) {
  if (!blog || !targetLang || targetLang === DEFAULT_LANGUAGE) {
    return {
      title: blog?.title || '',
      excerpt: blog?.excerpt || '',
      content: blog?.content || '',
      keywords: blog?.keywords ? blog.keywords.split(',').map(k => k.trim()).filter(Boolean) : [],
      faqs: faqs || [],
    }
  }

  const keywordList = blog.keywords
    ? blog.keywords.split(',').slice(0, 10).map(k => k.trim()).filter(Boolean)
    : []

  const { doc, nodes } = extractHtmlTextNodes(blog.content || '')
  const htmlStrings = nodes.map(n => n.nodeValue)
  const faqStrings = (faqs || []).flatMap(f => [f.q || '', f.a || ''])

  const allStrings = [
    blog.title || '',
    blog.excerpt || '',
    ...keywordList,
    ...faqStrings,
    ...htmlStrings,
  ]

  const translated = await translateTexts(allStrings, targetLang, signal)

  let cursor = 0
  const title = translated[cursor++]
  const excerpt = translated[cursor++]
  const keywords = keywordList.map(() => translated[cursor++])
  const translatedFaqs = (faqs || []).map(() => ({
    q: translated[cursor++],
    a: translated[cursor++],
  }))

  for (let i = 0; i < nodes.length; i++) {
    nodes[i].nodeValue = translated[cursor++]
  }

  return {
    title,
    excerpt,
    content: doc ? doc.body.innerHTML : blog.content || '',
    keywords,
    faqs: translatedFaqs,
  }
}
