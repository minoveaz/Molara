import { useState } from 'react'
import wordpressContent from '../data/wordpress-content.json'
import routeTranslations from '../data/route-translations.json'
import Seo from '../components/Seo'
import { copy, type Language } from '../i18n/copy'
import { sanitizeWordPressHtml } from '../utils/sanitizeWordPressHtml'
import { translateWordPressHtml } from '../utils/translateWordPressHtml'

type PageRecord = (typeof wordpressContent.pages)[number]
type PostRecord = (typeof wordpressContent.posts)[number]
type ArchiveRecord = (typeof wordpressContent.archives)[number]
type SiteRoute = {
  id: string
  path: string
  title: string
  kind: 'page' | 'post' | 'archive'
  page?: PageRecord
  post?: PostRecord
  archive?: ArchiveRecord
}
type RouteTranslation = { titleEn: string; descriptionEn: string }

const translations = routeTranslations as Record<string, RouteTranslation>
const assets = wordpressContent.assets as Record<string, string>

function routePath(url: string) {
  const path = new URL(url).pathname
  return path.endsWith('/') ? path : `${path}/`
}

const routes: SiteRoute[] = [
  ...wordpressContent.pages
    .filter((page) => page.status === 'publish')
    .map((page) => ({
      id: page.slug === 'inicio' ? 'home' : `page-${page.slug}`,
      path: routePath(page.url),
      title: page.title,
      kind: 'page' as const,
      page,
    })),
  ...wordpressContent.posts
    .filter((post) => post.status === 'publish')
    .map((post) => ({
      id: `post-${post.slug}`,
      path: routePath(post.url),
      title: post.title,
      kind: 'post' as const,
      post,
    })),
  ...wordpressContent.archives.map((archive) => ({
    id: archive.id,
    path: routePath(archive.url),
    title: archive.title,
    kind: 'archive' as const,
    archive,
  })),
]

const routeByPath = new Map(routes.map((route) => [route.path, route]))
const routeById = new Map(routes.map((route) => [route.id, route]))
const basePath = import.meta.env.BASE_URL.endsWith('/') ? import.meta.env.BASE_URL : `${import.meta.env.BASE_URL}/`

function getLocalPath() {
  let path = window.location.pathname
  if (basePath !== '/' && path.startsWith(basePath)) {
    path = `/${path.slice(basePath.length)}`
  }
  if (!path.startsWith('/')) path = `/${path}`
  if (!path.endsWith('/')) path = `${path}/`
  return path
}

function resolveLocation() {
  const localPath = getLocalPath()
  const language: Language = localPath === '/en/' || localPath.startsWith('/en/') ? 'en' : 'es'
  const spanishPath = language === 'en' ? `/${localPath.slice(4)}` : localPath
  const path = spanishPath === '//' ? '/' : spanishPath
  return { language, route: routeByPath.get(path) ?? null }
}

function getHref(route: SiteRoute, language: Language) {
  const localePrefix = language === 'en' ? 'en/' : ''
  const routeSuffix = route.path === '/' ? '' : route.path.slice(1)
  return `${basePath}${localePrefix}${routeSuffix}`
}

function getTitle(route: SiteRoute, language: Language) {
  return language === 'en' ? translations[route.id]?.titleEn ?? route.title : route.title
}

function getPlainText(html: string) {
  const template = document.createElement('template')
  template.innerHTML = html
  return (template.content.textContent ?? '').replace(/\s+/g, ' ').trim()
}

function getDescription(route: SiteRoute, language: Language) {
  if (language === 'en') {
    return translations[route.id]?.descriptionEn ?? copy.en.metaDescription
  }
  if (route.kind === 'archive') {
    return route.archive?.kind === 'category'
      ? 'Publicaciones de odontología de Molara.'
      : 'Publicaciones de AdminSmile en Molara.'
  }
  const html = route.post?.excerptHtml || route.post?.contentHtml || route.page?.contentHtml || ''
  const text = getPlainText(html)
  return text.length > 160 ? `${text.slice(0, 157).trimEnd()}…` : text
}

function formatDate(value: string, language: Language) {
  const date = new Date(value)
  const month = new Intl.DateTimeFormat(language === 'es' ? 'es-CO' : 'en', { month: 'long', timeZone: 'UTC' }).format(date)
  return `${month} ${date.getUTCDate()}, ${date.getUTCFullYear()}`
}

function assetHref(sourceUrl: string) {
  const normalized = new URL(sourceUrl, 'https://molaraips.com').href
  const sourcePath = new URL(normalized).pathname
  const asset = assets[sourceUrl] ?? assets[normalized] ?? Object.entries(assets).find(([url]) => new URL(url).pathname === sourcePath)?.[1]
  return asset ? `${basePath}${asset.replace(/^\/+/, '')}` : undefined
}

function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const { language, route } = resolveLocation()
  const text = copy[language]
  const home = routeById.get('home')!
  const about = routeById.get('page-sobre-nosotros')!
  const specialties = routeById.get('page-especialidades')!
  const blog = routeById.get('page-blog')!
  const contact = routeById.get('page-contacto')!
  const specialtyRoutes = routes.filter((item) => item.path.startsWith('/especialidades/') && item.path !== specialties.path)
  const archiveRoutes = routes.filter((item) => item.kind === 'archive')
  const activeRoute = route ?? home
  const pageTitle = getTitle(activeRoute, language)
  const description = route ? getDescription(activeRoute, language) : text.notFound
  const rewriteHref = (href: string) => {
    if (href.startsWith('#') || /^(mailto|tel):/i.test(href)) return href
    if (href.startsWith('/') && !href.startsWith('//')) {
      const target = routeByPath.get(routePath(`https://molaraips.com${href}`))
      return target ? `${getHref(target, language)}${new URL(href, 'https://molaraips.com').hash}` : href
    }
    if (!/^https?:\/\//i.test(href)) return href
    const source = new URL(href)
    if (source.hostname.replace(/^www\./, '') === 'molaraips.com') {
      if (source.pathname.startsWith('/wp-content/uploads/')) {
        return assetHref(source.href) ?? href
      }
      const target = routeByPath.get(routePath(source.href))
      if (target) return `${getHref(target, language)}${source.hash}`
    }
    return href
  }
  const renderedHtml = (html: string) => ({
    __html: sanitizeWordPressHtml(language === 'en' ? translateWordPressHtml(html) : html, {
      resolveAsset: assetHref,
      resolveHref: rewriteHref,
    }),
  })

  return (
    <>
      {route && (
        <Seo
          language={language}
          path={route.path}
          kind={route.kind}
          title={route.kind === 'page' && route.id === 'home' ? text.metaTitle : `${pageTitle} | Molara`}
          description={description}
          imageUrl={route.post?.featuredImageUrl ? assets[route.post.featuredImageUrl] : undefined}
        />
      )}
      {!route && <Seo language={language} path="/" kind="page" title={text.notFound} description={text.notFound} noIndex />}
      <a className="skip-link" href="#contenido">{text.skipToContent}</a>
      <header className="site-header">
        <a className="brand" href={getHref(home, language)} aria-label={language === 'es' ? 'Molara — inicio' : 'Molara — home'} onClick={() => setMenuOpen(false)}>
          <img src={`${basePath}images/molara-logo.png`} alt="Molara" width="124" height="78" />
          <span>{language === 'es' ? 'Odontología' : 'Dentistry'} <i>·</i> Bogotá</span>
        </a>
        <button className="menu-toggle" type="button" aria-expanded={menuOpen} aria-label={menuOpen ? text.closeMenu : text.menu} onClick={() => setMenuOpen(!menuOpen)}>
          <span /><span /><span />
        </button>
        <nav className={menuOpen ? 'navigation navigation-open' : 'navigation'} aria-label={text.mainNavigation}>
          <a href={getHref(home, language)} onClick={() => setMenuOpen(false)}>{text.nav.home}</a>
          <a href={getHref(specialties, language)} onClick={() => setMenuOpen(false)}>{text.nav.specialties}</a>
          <a href={getHref(about, language)} onClick={() => setMenuOpen(false)}>{text.nav.about}</a>
          <a href={getHref(blog, language)} onClick={() => setMenuOpen(false)}>{text.nav.blog}</a>
          <a href={getHref(contact, language)} onClick={() => setMenuOpen(false)}>{text.nav.contact}</a>
          <div className="language-switch" aria-label={text.language}>
            <a className={language === 'es' ? 'language-active' : ''} aria-current={language === 'es' ? 'page' : undefined} href={route ? getHref(route, 'es') : getHref(home, 'es')}>ES</a>
            <span aria-hidden="true">/</span>
            <a className={language === 'en' ? 'language-active' : ''} aria-current={language === 'en' ? 'page' : undefined} href={route ? getHref(route, 'en') : getHref(home, 'en')}>EN</a>
          </div>
          <a className="button button-small" href={getHref(contact, language)} onClick={() => setMenuOpen(false)}>{text.nav.appointment}<span aria-hidden="true"> ↗</span></a>
        </nav>
      </header>
      <main id="contenido">
        {route ? (
          <div className={`route-page route-${route.kind}`}>
            {route.kind === 'page' ? <h1 className="visually-hidden">{pageTitle}</h1> : (
              <header className="page-heading">
                <h1>{pageTitle}</h1>
                {route.post && <p className="post-date">{formatDate(route.post.date, language)} <span>·</span> <a href={getHref(routeById.get('author-adminsmile')!, language)}>AdminSmile</a> <span>·</span> <a href={getHref(routeById.get('category-odontologia')!, language)}>{language === 'es' ? 'Odontología' : 'Dentistry'}</a></p>}
              </header>
            )}
            {route.kind === 'post' && route.post?.featuredImageUrl && assetHref(route.post.featuredImageUrl) && (
              <img className="post-featured-image" src={assetHref(route.post.featuredImageUrl)} alt={route.post.featuredImageAlt || pageTitle} />
            )}
            {route.kind === 'archive' ? (
              <div className="archive-list">
                {wordpressContent.posts.map((post) => {
                  const postRoute = routeById.get(`post-${post.slug}`)!
                  const postTitle = getTitle(postRoute, language)
                  const image = post.featuredImageUrl ? assetHref(post.featuredImageUrl) : undefined
                  return (
                    <article className="archive-card" key={post.id}>
                      {image && <a className="archive-image-link" href={getHref(postRoute, language)}><img src={image} alt={post.featuredImageAlt || postTitle} loading="lazy" /></a>}
                      <p className="post-date">{formatDate(post.date, language)} <span>·</span> AdminSmile <span>·</span> {language === 'es' ? 'Odontología' : 'Dentistry'}</p>
                      <h2><a href={getHref(postRoute, language)}>{postTitle}</a></h2>
                      <div className="source-content" dangerouslySetInnerHTML={renderedHtml(post.excerptHtml || post.contentHtml)} />
                      <a className="text-link" href={getHref(postRoute, language)}>{text.readMore}<span aria-hidden="true"> ↗</span></a>
                    </article>
                  )
                })}
              </div>
            ) : route.kind === 'post' && route.post ? (
              <article className="source-content article-content" dangerouslySetInnerHTML={renderedHtml(route.post.contentHtml)} />
            ) : route.page ? (
              <article className="source-content" dangerouslySetInnerHTML={renderedHtml(route.page.contentHtml)} />
            ) : null}
          </div>
        ) : (
          <section className="not-found route-page">
            <h1>{text.notFound}</h1>
            <a className="button" href={getHref(home, language)}>{text.nav.home}</a>
          </section>
        )}
      </main>
      <footer className="site-footer">
        <a className="footer-brand" href={getHref(home, language)}><img src={`${basePath}images/molara-logo.png`} alt="Molara" width="98" height="62" /></a>
        <p>{text.footer}</p>
        <a className="back-top" href="#contenido" aria-label={text.backToTop}>↑</a>
        <nav className="footer-links" aria-label={text.footerNavigation}>
          {[home, specialties, ...specialtyRoutes, about, blog, contact, ...archiveRoutes].map((item) => (
            <a href={getHref(item, language)} key={item.id}>{getTitle(item, language)}</a>
          ))}
        </nav>
        <div className="footer-bottom"><span>© {new Date().getFullYear()} Molara</span><span>Bogotá, Colombia</span><span><a href={getHref(home, 'es')}>ES</a> / <a href={getHref(home, 'en')}>EN</a></span></div>
      </footer>
    </>
  )
}

export default App
