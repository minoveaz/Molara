import { useEffect } from 'react'
import type { Language } from '../i18n/copy'

const siteUrl = 'https://minoveaz.github.io/Molara'
const imageUrl = `${siteUrl}/images/molara-team.jpg`

function setMeta(attribute: 'name' | 'property', key: string, value: string) {
  let element = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`)
  if (!element) {
    element = document.createElement('meta')
    element.setAttribute(attribute, key)
    document.head.append(element)
  }
  element.content = value
}

function setAlternate(language: string, href: string) {
  let element = document.head.querySelector<HTMLLinkElement>(`link[rel="alternate"][hreflang="${language}"]`)
  if (!element) {
    element = document.createElement('link')
    element.rel = 'alternate'
    element.hreflang = language
    document.head.append(element)
  }
  element.href = href
}

export default function Seo({ language, title, description }: { language: Language; title: string; description: string }) {
  useEffect(() => {
    const spanishUrl = `${siteUrl}/`
    const englishUrl = `${siteUrl}/en/`
    const canonicalUrl = language === 'es' ? spanishUrl : englishUrl

    document.documentElement.lang = language === 'es' ? 'es-CO' : 'en'
    document.title = title
    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
    if (!canonical) {
      canonical = document.createElement('link')
      canonical.rel = 'canonical'
      document.head.append(canonical)
    }
    canonical.href = canonicalUrl
    setAlternate('es-CO', spanishUrl)
    setAlternate('en', englishUrl)
    setAlternate('x-default', spanishUrl)
    setMeta('name', 'description', description)
    setMeta('property', 'og:title', title)
    setMeta('property', 'og:description', description)
    setMeta('property', 'og:url', canonicalUrl)
    setMeta('property', 'og:image', imageUrl)
    setMeta('name', 'twitter:title', title)
    setMeta('name', 'twitter:description', description)
    setMeta('name', 'twitter:image', imageUrl)
  }, [description, language, title])

  return null
}