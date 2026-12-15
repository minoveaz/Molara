import wordpressContent from '../data/wordpress-content.json'
import routeTranslations from '../data/route-translations.json'
import Seo from '../components/Seo'
import { Button, type SiteLink } from '../components/atoms'
import {
  BlogArticleLayout,
  BlogIndexLayout,
  ContactPageLayout,
  ContentPageLayout,
  PublicLayout,
  SpecialtyPageLayout,
} from '../components/layouts'
import { BlogPostCard } from '../components/molecules'
import { BlogGrid, ContactFormMount, HomeLanding, type Testimonial } from '../components/organisms'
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
const appointmentUrl = 'https://wa.link/s2ncrr'
const homeHeroSourceUrl = 'https://molaraips.com/wp-content/uploads/2025/10/Molara_-4-1.jpg'
const homeHeroSizes = '(min-width: 1320px) 490px, (min-width: 960px) 38vw, (min-width: 681px) calc(45vw - 45px), calc(100vw - 116px)'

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

function sourceAssetPath(sourceUrl: string) {
  const normalized = new URL(sourceUrl, 'https://molaraips.com').href
  const sourcePath = new URL(normalized).pathname
  return assets[sourceUrl] ?? assets[normalized] ?? Object.entries(assets).find(([url]) => new URL(url).pathname === sourcePath)?.[1]
}

function optimizedAssetPath(asset: string) {
  return asset.replace(/\.(?:jpe?g|png)$/i, '.webp').replace(/^\/+/, '')
}

function assetHref(sourceUrl: string) {
  const asset = sourceAssetPath(sourceUrl)
  return asset ? `${basePath}${optimizedAssetPath(asset)}` : undefined
}

function assetSrcSet(sourceUrl: string, widths: number[], originalWidth: number) {
  const asset = sourceAssetPath(sourceUrl)
  if (!asset) return undefined
  const optimizedAsset = optimizedAssetPath(asset)
  const variants = widths.map((width) => {
    const path = optimizedAsset.replace(/\.webp$/i, `-${width}w.webp`)
    return `${basePath}${path} ${width}w`
  })
  return [...variants, `${basePath}${optimizedAsset} ${originalWidth}w`].join(', ')
}

function getTestimonials(html: string, language: Language): Testimonial[] {
  const template = document.createElement('template')
  template.innerHTML = html
  const reviewsTemplate = template.content.querySelector<HTMLTemplateElement>('template#trustindex-google-widget-html')
  if (!reviewsTemplate) return []

  return Array.from(reviewsTemplate.content.querySelectorAll('.ti-review-item')).flatMap((item, index) => {
    const name = item.querySelector('.ti-name')?.textContent?.trim()
    const quote = item.querySelector('.ti-review-content')?.textContent?.trim()
    const sourceVerified = item.querySelector('.ti-verified-review')?.textContent?.trim()
    const verified = sourceVerified && language === 'en' ? translateWordPressHtml(sourceVerified) : sourceVerified
    return name && quote && verified ? [{ id: `${index}-${name}`, name, quote, verified }] : []
  })
}

function App() {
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
  const linkFor = (item: SiteRoute): SiteLink => ({ id: item.id, href: getHref(item, language), label: getTitle(item, language) })
  const homeLink = linkFor(home)
  const homeSpanishHref = getHref(home, 'es')
  const homeEnglishHref = getHref(home, 'en')
  const siteLinks = [home, about, blog, contact].map(linkFor)
  const specialtyLinks = [specialties, ...specialtyRoutes].map(linkFor)
  const blogLinks = [blog, ...archiveRoutes].map(linkFor)
  const homeHeroImage = assetHref(homeHeroSourceUrl)
  const homeHeroSrcSet = assetSrcSet(homeHeroSourceUrl, [480, 768, 1200], 1500)
  if (!homeHeroImage || !homeHeroSrcSet) {
    throw new Error('The local homepage hero image is missing from the asset map.')
  }
  const homeArticles = wordpressContent.posts
    .filter((post) => post.status === 'publish')
    .sort((a, b) => Date.parse(b.date) - Date.parse(a.date))
    .slice(0, 3)
    .flatMap((post) => {
      const postRoute = routeById.get(`post-${post.slug}`)
      const image = post.featuredImageUrl ? assetHref(post.featuredImageUrl) : undefined
      return postRoute && image
        ? [{ id: String(post.id), href: getHref(postRoute, language), title: getTitle(postRoute, language), image, width: 1600, height: 900 }]
        : []
    })
  const pageTitle = getTitle(activeRoute, language)
  const description = route ? getDescription(activeRoute, language) : text.notFound
  const spanishHref = route ? getHref(route, 'es') : getHref(home, 'es')
  const englishHref = route ? getHref(route, 'en') : getHref(home, 'en')
  const breadcrumbLinks: SiteLink[] = route && route.id !== 'home'
    ? [
      linkFor(home),
      ...(route.kind === 'post' || route.kind === 'archive'
        ? [linkFor(blog)]
        : route.path.startsWith('/especialidades/') && route.id !== specialties.id
          ? [linkFor(specialties)]
          : []),
    ]
    : []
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
          imageUrl={route.post?.featuredImageUrl && sourceAssetPath(route.post.featuredImageUrl)
            ? optimizedAssetPath(sourceAssetPath(route.post.featuredImageUrl)!)
            : undefined}
        />
      )}
      {!route && <Seo language={language} path="/" kind="page" title={text.notFound} description={text.notFound} noIndex />}
      <PublicLayout
        language={language}
        homeHref={homeLink.href}
        spanishHref={spanishHref}
        englishHref={englishHref}
        homeSpanishHref={homeSpanishHref}
        homeEnglishHref={homeEnglishHref}
        siteLinks={siteLinks}
        specialtyLinks={specialtyLinks}
        specialtyLabel={text.nav.specialties}
        appointmentHref={appointmentUrl}
        appointmentLabel={text.nav.appointment}
        languageLabel={text.language}
        navigationLabel={text.mainNavigation}
        menuLabel={text.menu}
        closeMenuLabel={text.closeMenu}
        footerLabel={text.footer}
        footerNavigationLabel={text.footerNavigation}
        blogLinks={blogLinks}
        backToTopLabel={text.backToTop}
        skipToContent={text.skipToContent}
        contact={{
          addressLabel: language === 'es' ? 'Dirección' : 'Address',
          address: 'Cra. 17 #89-31, Oficina 802 Edificio Gaia, Bogotá',
          emailLabel: 'Email',
          email: 'contacto@smilegroup.com',
          phoneLabel: language === 'es' ? 'Teléfono' : 'Phone',
          phones: ['+57 310 8508966', '+57 300 6088818'],
        }}
      >
        {route ? (
          route.kind === 'archive' ? (
            <BlogIndexLayout breadcrumbs={breadcrumbLinks} breadcrumbLabel={language === 'es' ? 'Ruta de navegación' : 'Breadcrumbs'} title={pageTitle}>
              <BlogGrid>
                {wordpressContent.posts.filter((post) => post.status === 'publish').map((post) => {
                  const postRoute = routeById.get(`post-${post.slug}`)!
                  const postTitle = getTitle(postRoute, language)
                  const image = post.featuredImageUrl ? assetHref(post.featuredImageUrl) : undefined
                  return (
                    <BlogPostCard
                      key={post.id}
                      href={getHref(postRoute, language)}
                      title={postTitle}
                      date={formatDate(post.date, language)}
                      author="AdminSmile"
                      category={language === 'es' ? 'Odontología' : 'Dentistry'}
                      image={image}
                      imageAlt={post.featuredImageAlt}
                      imageWidth={1600}
                      imageHeight={900}
                      readMore={text.readMore}
                    >
                      <div dangerouslySetInnerHTML={renderedHtml(post.excerptHtml || post.contentHtml)} />
                    </BlogPostCard>
                  )
                })}
              </BlogGrid>
            </BlogIndexLayout>
          ) : route.kind === 'post' && route.post ? (
            <BlogArticleLayout
              breadcrumbs={breadcrumbLinks}
              breadcrumbLabel={language === 'es' ? 'Ruta de navegación' : 'Breadcrumbs'}
              title={pageTitle}
              metadata={(
                <>
                  {formatDate(route.post.date, language)} <span>·</span>{' '}
                  <a href={getHref(routeById.get('author-adminsmile')!, language)}>AdminSmile</a>
                  {' '}<span>·</span>{' '}
                  <a href={getHref(routeById.get('category-odontologia')!, language)}>{language === 'es' ? 'Odontología' : 'Dentistry'}</a>
                </>
              )}
              image={route.post.featuredImageUrl && assetHref(route.post.featuredImageUrl)
                ? { src: assetHref(route.post.featuredImageUrl)!, alt: route.post.featuredImageAlt || pageTitle, width: 1600, height: 900 }
                : undefined}
            >
              <div dangerouslySetInnerHTML={renderedHtml(route.post.contentHtml)} />
            </BlogArticleLayout>
          ) : route.page ? (
            route.id === contact.id ? (
              <ContactPageLayout breadcrumbs={breadcrumbLinks} breadcrumbLabel={language === 'es' ? 'Ruta de navegación' : 'Breadcrumbs'} title={pageTitle}>
                <ContactFormMount
                  language={language}
                  html={renderedHtml(route.page.contentHtml.replace(/<form\b[\s\S]*?<\/form>/i, '<div class="contact-form-placeholder"></div>')).__html}
                />
              </ContactPageLayout>
            ) : route.path.startsWith('/especialidades/') && route.id !== specialties.id ? (
              <SpecialtyPageLayout breadcrumbs={breadcrumbLinks} breadcrumbLabel={language === 'es' ? 'Ruta de navegación' : 'Breadcrumbs'} title={pageTitle}>
                <article className="source-content" dangerouslySetInnerHTML={renderedHtml(route.page.contentHtml)} />
              </SpecialtyPageLayout>
            ) : route.id === 'home' ? (
              <ContentPageLayout title={pageTitle} hideTitle>
                <HomeLanding
                  content={text.homeLanding}
                  heroImage={{
                    src: homeHeroImage,
                    srcSet: homeHeroSrcSet,
                    sizes: homeHeroSizes,
                    width: 1500,
                    height: 844,
                    alt: language === 'es' ? 'Equipo de Molara' : 'Molara team',
                  }}
                  appointmentHref={appointmentUrl}
                  aboutHref={getHref(about, language)}
                  specialtiesHref={getHref(specialties, language)}
                  specialtyLinks={specialtyRoutes.map(linkFor)}
                  articlesHref={getHref(blog, language)}
                  articles={homeArticles}
                  reviews={getTestimonials(route.page.contentHtml, language).slice(0, 3)}
                  contactHref={getHref(contact, language)}
                />
              </ContentPageLayout>
            ) : (
              <ContentPageLayout breadcrumbs={breadcrumbLinks} breadcrumbLabel={language === 'es' ? 'Ruta de navegación' : 'Breadcrumbs'} title={pageTitle}>
                <article className="source-content" dangerouslySetInnerHTML={renderedHtml(route.page.contentHtml)} />
              </ContentPageLayout>
            )
          ) : null
        ) : (
          <section className="not-found route-page">
            <h1>{text.notFound}</h1>
            <Button href={getHref(home, language)}>{text.nav.home}</Button>
          </section>
        )}
      </PublicLayout>
    </>
  )
}

export default App
