import type { ReactNode } from 'react'
import { FormLabel, Heading, NavLink, TextLink, type SiteLink } from './atoms'

export function LanguageSwitcher({
  language,
  spanishHref,
  englishHref,
  label,
}: {
  language: 'es' | 'en'
  spanishHref: string
  englishHref: string
  label: string
}) {
  return (
    <div className="language-switch" role="group" aria-label={label}>
      <a className={language === 'es' ? 'language-active' : ''} aria-current={language === 'es' ? 'page' : undefined} href={spanishHref}>ES</a>
      <span aria-hidden="true">/</span>
      <a className={language === 'en' ? 'language-active' : ''} aria-current={language === 'en' ? 'page' : undefined} href={englishHref}>EN</a>
    </div>
  )
}

export function Breadcrumbs({
  links,
  currentLabel,
  navigationLabel,
}: {
  links: SiteLink[]
  currentLabel: string
  navigationLabel: string
}) {
  return (
    <nav className="breadcrumbs" aria-label={navigationLabel}>
      <ol>
        {links.map((link) => (
          <li key={link.id}><a href={link.href}>{link.label}</a></li>
        ))}
        <li aria-current="page">{currentLabel}</li>
      </ol>
    </nav>
  )
}

export function SectionHeading({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <Heading as="h2" className={`footer-section-heading ${className}`.trim()}>{children}</Heading>
}

export function FormField({ id, label, children }: { id: string; label: string; children: ReactNode }) {
  return (
    <div className="contact-form-field">
      <FormLabel htmlFor={id}>{label}</FormLabel>
      {children}
    </div>
  )
}

export function SpecialtyCard({ link, onClick, className = '' }: { link: SiteLink; onClick?: () => void; className?: string }) {
  return <NavLink link={link} onClick={onClick} className={className} />
}

export function BlogPreviewCard({
  href,
  title,
  image,
  width,
  height,
  readMore,
}: {
  href: string
  title: string
  image: string
  width: number
  height: number
  readMore: string
}) {
  return (
    <article className="blog-preview-card">
      <a className="blog-preview-image" href={href} tabIndex={-1} aria-hidden="true">
        <img src={image} alt="" width={width} height={height} loading="lazy" decoding="async" />
      </a>
      <h3><a href={href}>{title}</a></h3>
      <TextLink href={href}>{readMore}<span aria-hidden="true"> ↗</span></TextLink>
    </article>
  )
}

export function BlogPostCard({
  href,
  title,
  date,
  author,
  category,
  image,
  imageAlt,
  imageWidth,
  imageHeight,
  readMore,
  children,
}: {
  href: string
  title: string
  date: string
  author: string
  category: string
  image?: string
  imageAlt?: string
  imageWidth?: number
  imageHeight?: number
  readMore: string
  children?: ReactNode
}) {
  return (
    <article className="archive-card">
      {image && (
        <a className="archive-image-link" href={href}>
          <img src={image} alt={imageAlt || title} width={imageWidth} height={imageHeight} loading="lazy" decoding="async" />
        </a>
      )}
      <p className="post-date">{date} <span>·</span> {author} <span>·</span> {category}</p>
      <h2><a href={href}>{title}</a></h2>
      {children && <div className="source-content">{children}</div>}
      <TextLink href={href}>{readMore}<span aria-hidden="true"> ↗</span></TextLink>
    </article>
  )
}

export function TestimonialCard({
  name,
  quote,
  verified,
}: {
  name: string
  quote: string
  verified: string
}) {
  return (
    <article className="testimonial-card">
      <blockquote><p>{quote}</p></blockquote>
      <p className="testimonial-name">{name}</p>
      <p className="testimonial-verified">{verified}</p>
    </article>
  )
}

export function ContactDetail({
  label,
  value,
  href,
}: {
  label: string
  value: string
  href?: string
}) {
  return (
    <div className="contact-detail">
      <dt>{label}</dt>
      <dd>{href ? <a href={href}>{value}</a> : value}</dd>
    </div>
  )
}

export function CtaBanner({ href, children }: { href: string; children: ReactNode }) {
  return <a className="cta-banner" href={href}>{children}<span aria-hidden="true">↗</span></a>
}
