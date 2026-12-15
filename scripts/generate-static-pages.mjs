import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const dist = join(root, 'dist')
const siteUrl = 'https://minoveaz.github.io/Molara'
const homeHeroAsset = 'images/site/047_Molara_-4-1.webp'
const homeHeroWidths = [480, 768, 1200, 1500]
const homeHeroSizes = '(min-width: 1320px) 490px, (min-width: 960px) 38vw, (min-width: 681px) calc(45vw - 45px), calc(100vw - 116px)'
const content = JSON.parse(await readFile(join(root, 'src', 'data', 'wordpress-content.json'), 'utf8'))
const translations = JSON.parse(await readFile(join(root, 'src', 'data', 'route-translations.json'), 'utf8'))
const assetMap = content.assets
const template = await readFile(join(dist, 'index.html'), 'utf8')

function pathFromUrl(url) {
  const path = new URL(url).pathname
  return path.endsWith('/') ? path : `${path}/`
}

const routes = [
  ...content.pages.filter((page) => page.status === 'publish').map((page) => ({
    id: page.slug === 'inicio' ? 'home' : `page-${page.slug}`,
    path: pathFromUrl(page.url),
    title: page.title,
    kind: 'page',
    page,
  })),
  ...content.posts.filter((post) => post.status === 'publish').map((post) => ({
    id: `post-${post.slug}`,
    path: pathFromUrl(post.url),
    title: post.title,
    kind: 'post',
    post,
  })),
  ...content.archives.map((archive) => ({
    id: archive.id,
    path: pathFromUrl(archive.url),
    title: archive.title,
    kind: 'archive',
    archive,
  })),
]

if (routes.length !== 22 || new Set(routes.map((route) => route.path)).size !== routes.length) {
  throw new Error(`Expected 22 unique public routes; found ${routes.length}.`)
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

function decodeEntities(value) {
  const named = {
    amp: '&', apos: "'", copy: '©', gt: '>', hellip: '…', ldquo: '“', lt: '<',
    mdash: '—', nbsp: ' ', ndash: '–', quot: '"', rdquo: '”', rsquo: '’',
  }
  return value.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, entity) => {
    if (entity[0] === '#') {
      const codePoint = entity[1].toLowerCase() === 'x'
        ? Number.parseInt(entity.slice(2), 16)
        : Number.parseInt(entity.slice(1), 10)
      return Number.isFinite(codePoint) ? String.fromCodePoint(codePoint) : match
    }
    return named[entity.toLowerCase()] ?? match
  })
}

function plainText(html) {
  return decodeEntities(html
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim()
}

function titleFor(route, language) {
  return language === 'en' ? translations[route.id]?.titleEn ?? route.title : route.title
}

function descriptionFor(route, language) {
  if (language === 'en') return translations[route.id]?.descriptionEn ?? 'Explore Molara in Bogotá.'
  if (route.kind === 'archive') {
    return route.archive.kind === 'category'
      ? 'Publicaciones de odontología de Molara.'
      : 'Publicaciones de AdminSmile en Molara.'
  }
  const source = route.post?.excerptHtml || route.page?.excerptHtml || route.post?.contentHtml || route.page?.contentHtml || ''
  const text = plainText(source)
  return text.length > 160 ? `${text.slice(0, 157).trimEnd()}…` : text
}

function canonicalFor(route, language) {
  const path = language === 'en'
    ? `/en${route.path === '/' ? '/' : route.path}`
    : route.path
  return `${siteUrl}${path}`
}

function optimizedAssetPath(path) {
  return path.replace(/\.(?:jpe?g|png)$/i, '.webp')
}

function addHomeHeroPreload(html, route, language) {
  if (route.id !== 'home') return html
  const assetPrefix = language === 'en' ? '../' : ''
  const heroUrl = `${assetPrefix}${homeHeroAsset}`
  const imageSrcSet = homeHeroWidths.map((width) => {
    const source = width === 1500
      ? heroUrl
      : `${assetPrefix}images/site/047_Molara_-4-1-${width}w.webp`
    return `${source} ${width}w`
  }).join(', ')
  const preload = `<link rel="preload" as="image" href="${heroUrl}" imagesrcset="${escapeHtml(imageSrcSet)}" imagesizes="${homeHeroSizes}" fetchpriority="high" />`
  return html.replace('</head>', `  ${preload}\n  </head>`)
}

function updateMeta(html, attribute, key, value) {
  const pattern = new RegExp(`<meta\\s+${attribute}="${key}"\\s+content="[^"]*"\\s*\\/?>`, 'i')
  const tag = `<meta ${attribute}="${key}" content="${escapeHtml(value)}" />`
  return pattern.test(html) ? html.replace(pattern, tag) : html.replace('</head>', `  ${tag}\n  </head>`)
}

function updateLink(html, rel, href, hreflang) {
  const lang = hreflang ? `\\s+hreflang="${hreflang}"` : ''
  const pattern = new RegExp(`<link\\s+rel="${rel}"${lang}\\s+href="[^"]*"\\s*\\/?>`, 'i')
  const langAttribute = hreflang ? ` hreflang="${hreflang}"` : ''
  const tag = `<link rel="${rel}"${langAttribute} href="${escapeHtml(href)}" />`
  return pattern.test(html) ? html.replace(pattern, tag) : html.replace('</head>', `  ${tag}\n  </head>`)
}

function outputHtml(route, language) {
  const title = route.id === 'home'
    ? language === 'es' ? 'Molara | Odontología en Bogotá' : 'Molara | Dentistry in Bogotá'
    : `${titleFor(route, language)} | Molara`
  const description = descriptionFor(route, language)
  const canonical = canonicalFor(route, language)
  const spanishUrl = canonicalFor(route, 'es')
  const englishUrl = canonicalFor(route, 'en')
  const featuredSource = route.post?.featuredImageUrl
  const mappedImage = featuredSource ? assetMap[featuredSource] : undefined
  const localImage = mappedImage ? optimizedAssetPath(mappedImage) : undefined
  const socialImage = localImage ? `${siteUrl}/${localImage.replace(/^\/+/, '')}` : `${siteUrl}/${homeHeroAsset}`
  let html = template
    .replace(/<html lang="[^"]*">/i, `<html lang="${language === 'es' ? 'es-CO' : 'en'}">`)
    .replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(title)}</title>`)

  html = updateMeta(html, 'name', 'description', description)
  html = updateMeta(html, 'name', 'robots', 'index,follow,max-image-preview:large')
  html = updateMeta(html, 'property', 'og:type', route.kind === 'post' ? 'article' : 'website')
  html = updateMeta(html, 'property', 'og:title', title)
  html = updateMeta(html, 'property', 'og:description', description)
  html = updateMeta(html, 'property', 'og:url', canonical)
  html = updateMeta(html, 'property', 'og:image', socialImage)
  html = updateMeta(html, 'property', 'og:image:alt', title)
  html = updateMeta(html, 'name', 'twitter:title', title)
  html = updateMeta(html, 'name', 'twitter:description', description)
  html = updateMeta(html, 'name', 'twitter:image', socialImage)
  html = updateLink(html, 'canonical', canonical)
  html = updateLink(html, 'alternate', spanishUrl, 'es-CO')
  html = updateLink(html, 'alternate', englishUrl, 'en')
  html = updateLink(html, 'alternate', spanishUrl, 'x-default')

  const pageSchema = {
    '@context': 'https://schema.org',
    '@type': route.kind === 'post' ? 'BlogPosting' : route.kind === 'archive' ? 'CollectionPage' : 'WebPage',
    name: title,
    description,
    url: canonical,
    inLanguage: language === 'es' ? 'es-CO' : 'en',
    ...(route.post ? { datePublished: route.post.date, dateModified: route.post.modified } : {}),
    ...(socialImage ? { image: socialImage } : {}),
  }
  html = html.replace('</head>', `  <script type="application/ld+json">${JSON.stringify(pageSchema)}</script>\n  </head>`)
  html = addHomeHeroPreload(html, route, language)
  return html
}

async function writeRoute(route, language) {
  const localeDirectory = language === 'en' ? 'en' : ''
  const routeDirectory = route.path === '/' ? '' : route.path.replace(/^\/|\/$/g, '')
  const directory = join(dist, localeDirectory, routeDirectory)
  await mkdir(directory, { recursive: true })
  await writeFile(join(directory, 'index.html'), outputHtml(route, language), 'utf8')
}

for (const route of routes) {
  await writeRoute(route, 'es')
  await writeRoute(route, 'en')
}

const home = routes.find((route) => route.id === 'home')
await writeFile(join(dist, '404.html'), outputHtml(home, 'en'), 'utf8')

const sitemapEntries = routes.map((route) => {
  const spanishUrl = canonicalFor(route, 'es')
  const englishUrl = canonicalFor(route, 'en')
  const lastModified = route.post?.modified || route.page?.modified
  return [
    '  <url>',
    `    <loc>${spanishUrl}</loc>`,
    ...(lastModified ? [`    <lastmod>${lastModified.slice(0, 10)}</lastmod>`] : []),
    `    <xhtml:link rel="alternate" hreflang="es-CO" href="${spanishUrl}" />`,
    `    <xhtml:link rel="alternate" hreflang="en" href="${englishUrl}" />`,
    `    <xhtml:link rel="alternate" hreflang="x-default" href="${spanishUrl}" />`,
    '  </url>',
    '  <url>',
    `    <loc>${englishUrl}</loc>`,
    ...(lastModified ? [`    <lastmod>${lastModified.slice(0, 10)}</lastmod>`] : []),
    `    <xhtml:link rel="alternate" hreflang="es-CO" href="${spanishUrl}" />`,
    `    <xhtml:link rel="alternate" hreflang="en" href="${englishUrl}" />`,
    `    <xhtml:link rel="alternate" hreflang="x-default" href="${spanishUrl}" />`,
    '  </url>',
  ].join('\n')
})
const sitemap = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
  ...sitemapEntries,
  '</urlset>',
  '',
].join('\n')
await writeFile(join(root, 'public', 'sitemap.xml'), sitemap, 'utf8')
await writeFile(join(dist, 'sitemap.xml'), sitemap, 'utf8')

console.log(`Generated ${routes.length} public routes in Spanish and English, plus 404.html and sitemap.xml.`)
