import type { ReactNode } from 'react'
import { Container, type SiteLink } from './atoms'
import { Breadcrumbs } from './molecules'
import { Footer, Header } from './organisms'
import type { Language } from '../i18n/copy'

export function PublicLayout({
  language,
  homeHref,
  spanishHref,
  englishHref,
  homeSpanishHref,
  homeEnglishHref,
  siteLinks,
  specialtyLinks,
  specialtyLabel,
  appointmentHref,
  appointmentLabel,
  languageLabel,
  navigationLabel,
  menuLabel,
  closeMenuLabel,
  footerLabel,
  footerNavigationLabel,
  blogLinks,
  backToTopLabel,
  contact,
  skipToContent,
  children,
}: {
  language: Language
  homeHref: string
  spanishHref: string
  englishHref: string
  homeSpanishHref: string
  homeEnglishHref: string
  siteLinks: SiteLink[]
  specialtyLinks: SiteLink[]
  specialtyLabel: string
  appointmentHref: string
  appointmentLabel: string
  languageLabel: string
  navigationLabel: string
  menuLabel: string
  closeMenuLabel: string
  footerLabel: string
  footerNavigationLabel: string
  blogLinks: SiteLink[]
  backToTopLabel: string
  contact: {
    addressLabel: string
    address: string
    emailLabel: string
    email: string
    phoneLabel: string
    phones: string[]
  }
  skipToContent: string
  children: ReactNode
}) {
  return (
    <>
      <a className="skip-link" href="#contenido">{skipToContent}</a>
      <Header
        language={language}
        homeHref={homeHref}
        spanishHref={spanishHref}
        englishHref={englishHref}
        siteLinks={siteLinks}
        specialtyLinks={specialtyLinks}
        specialtyLabel={specialtyLabel}
        appointmentHref={appointmentHref}
        appointmentLabel={appointmentLabel}
        languageLabel={languageLabel}
        navigationLabel={navigationLabel}
        menuLabel={menuLabel}
        closeMenuLabel={closeMenuLabel}
      />
      <main id="contenido">{children}</main>
      <Footer
        language={language}
        homeHref={homeHref}
        homeSpanishHref={homeSpanishHref}
        homeEnglishHref={homeEnglishHref}
        siteLinks={siteLinks}
        specialtyLinks={specialtyLinks}
        blogLinks={blogLinks}
        appointmentHref={appointmentHref}
        appointmentLabel={appointmentLabel}
        footerLabel={footerLabel}
        footerNavigationLabel={footerNavigationLabel}
        backToTopLabel={backToTopLabel}
        {...contact}
      />
    </>
  )
}

function PageFrame({
  className,
  breadcrumbs,
  currentLabel,
  breadcrumbLabel,
  children,
}: {
  className: string
  breadcrumbs?: SiteLink[]
  currentLabel?: string
  breadcrumbLabel?: string
  children: ReactNode
}) {
  return (
    <Container className={`route-page ${className}`}>
      {breadcrumbs && currentLabel && breadcrumbLabel && <Breadcrumbs links={breadcrumbs} currentLabel={currentLabel} navigationLabel={breadcrumbLabel} />}
      {children}
    </Container>
  )
}

export function ContentPageLayout({
  breadcrumbs,
  breadcrumbLabel,
  title,
  hideTitle = false,
  children,
}: {
  breadcrumbs?: SiteLink[]
  breadcrumbLabel?: string
  title: string
  hideTitle?: boolean
  children: ReactNode
}) {
  return (
    <PageFrame className="route-page-content" breadcrumbs={breadcrumbs} currentLabel={title} breadcrumbLabel={breadcrumbLabel}>
      {!hideTitle && <h1 className="visually-hidden">{title}</h1>}
      {children}
    </PageFrame>
  )
}

export function SpecialtyPageLayout({ breadcrumbs, breadcrumbLabel, title, children }: { breadcrumbs: SiteLink[]; breadcrumbLabel?: string; title: string; children: ReactNode }) {
  return (
    <PageFrame className="route-specialty" breadcrumbs={breadcrumbs} currentLabel={title} breadcrumbLabel={breadcrumbLabel}>
      <h1 className="visually-hidden">{title}</h1>
      {children}
    </PageFrame>
  )
}

export function BlogIndexLayout({ breadcrumbs, breadcrumbLabel, title, children }: { breadcrumbs?: SiteLink[]; breadcrumbLabel?: string; title: string; children: ReactNode }) {
  return (
    <PageFrame className="route-blog-index" breadcrumbs={breadcrumbs} currentLabel={title} breadcrumbLabel={breadcrumbLabel}>
      <header className="page-heading"><h1>{title}</h1></header>
      {children}
    </PageFrame>
  )
}

export function BlogArticleLayout({
  breadcrumbs,
  breadcrumbLabel,
  title,
  metadata,
  image,
  children,
}: {
  breadcrumbs?: SiteLink[]
  breadcrumbLabel?: string
  title: string
  metadata: ReactNode
  image?: { src: string; alt: string; width: number; height: number }
  children: ReactNode
}) {
  return (
    <PageFrame className="route-blog-article" breadcrumbs={breadcrumbs} currentLabel={title} breadcrumbLabel={breadcrumbLabel}>
      <header className="page-heading">
        <h1>{title}</h1>
        <div className="post-date">{metadata}</div>
      </header>
      {image && (
        <img
          className="post-featured-image"
          src={image.src}
          alt={image.alt}
          width={image.width}
          height={image.height}
          loading="eager"
          decoding="async"
          fetchPriority="high"
        />
      )}
      <article className="source-content article-content">{children}</article>
    </PageFrame>
  )
}

export function ContactPageLayout({ breadcrumbs, breadcrumbLabel, title, children }: { breadcrumbs?: SiteLink[]; breadcrumbLabel?: string; title: string; children: ReactNode }) {
  return (
    <PageFrame className="route-contact" breadcrumbs={breadcrumbs} currentLabel={title} breadcrumbLabel={breadcrumbLabel}>
      <h1 className="visually-hidden">{title}</h1>
      {children}
    </PageFrame>
  )
}
