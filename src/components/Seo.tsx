import { useEffect } from 'react'
import type { Language } from '../i18n/copy'

const siteUrl = 'https://minoveaz.github.io/Molara'
const fallbackImage = `${siteUrl}/images/site/047_Molara_-4-1.webp`

function setMeta(attribute: 'name' | 'property', key: string, value: string) {
  let element = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`)
  if (!element) {
    element = document.createElement('meta')
    element.setAttribute(attribute, key)
    document.head.append(element)
  }
  element.content = value
}

function setLink(rel: string, href: string, hreflang?: string) {
  const selector = hreflang
    ? `link[rel="${rel}"][hreflang="${hreflang}"]`
    : `link[rel="${rel}"]`
  let element = document.head.querySelector<HTMLLinkElement>(selector)
  if (!element) {
    element = document.createElement('link')
    element.rel = rel
    if (hreflang) element.hreflang = hreflang
    document.head.append(element)
  }
  element.href = href
}

function canonicalPath(path: string, language: Language) {
  const localizedPath = language === 'en'
    ? `/en${path === '/' ? '/' : path}`
    : path
  return `${siteUrl}${localizedPath}`
}

export default function Seo({
  language,
  path,
  kind,
  title,
  description,
  imageUrl,
  noIndex = false,
}: {
  language: Language
  path: string
  kind: 'page' | 'post' | 'archive'
  title: string
  description: string
  imageUrl?: string
  noIndex?: boolean
}) {
  useEffect(() => {
    const spanishUrl = canonicalPath(path, 'es')
    const englishUrl = canonicalPath(path, 'en')
    const canonicalUrl = language === 'es' ? spanishUrl : englishUrl
    const socialImage = imageUrl ? new URL(imageUrl, `${siteUrl}/`).href : fallbackImage

    document.documentElement.lang = language === 'es' ? 'es-CO' : 'en'
    document.title = title
    setLink('canonical', canonicalUrl)
    setLink('alternate', spanishUrl, 'es-CO')
    setLink('alternate', englishUrl, 'en')
    setLink('alternate', spanishUrl, 'x-default')
    setMeta('name', 'description', description)
    setMeta('name', 'robots', noIndex ? 'noindex,nofollow' : 'index,follow,max-image-preview:large')
    setMeta('property', 'og:type', kind === 'post' ? 'article' : 'website')
    setMeta('property', 'og:title', title)
    setMeta('property', 'og:description', description)
    setMeta('property', 'og:url', canonicalUrl)
    setMeta('property', 'og:image', socialImage)
    setMeta('name', 'twitter:title', title)
    setMeta('name', 'twitter:description', description)
    setMeta('name', 'twitter:image', socialImage)
  }, [description, imageUrl, kind, language, noIndex, path, title])

  return null
}
