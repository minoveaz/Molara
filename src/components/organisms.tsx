import { createRoot } from 'react-dom/client'
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react'
import { BrandMark, Button, Checkbox, Container, FormLabel, IconButton, Input, NavLink, Select, Text, TextArea, type SiteLink } from './atoms'
import { ContactDetail, CtaBanner, FormField, LanguageSwitcher, SectionHeading, SpecialtyCard, TestimonialCard } from './molecules'
import { copy, type Language } from '../i18n/copy'

const navigationId = 'main-navigation'
const specialtiesId = 'specialty-links'

export function SpecialtyGrid({ children }: { children: ReactNode }) {
  return <div className="specialty-grid">{children}</div>
}

export function MobileNavigation({
  menuOpen,
  onToggle,
  navigationLabel,
  menuLabel,
  closeLabel,
  children,
  buttonRef,
}: {
  menuOpen: boolean
  onToggle: () => void
  navigationLabel: string
  menuLabel: string
  closeLabel: string
  children: ReactNode
  buttonRef: RefObject<HTMLButtonElement | null>
}) {
  return (
    <>
      <IconButton
        label={menuOpen ? closeLabel : menuLabel}
        controls={navigationId}
        expanded={menuOpen}
        onClick={onToggle}
        buttonRef={buttonRef}
      >
        <span aria-hidden="true">{menuOpen ? '×' : '☰'}</span>
      </IconButton>
      <nav id={navigationId} className={`navigation${menuOpen ? ' navigation-open' : ''}`} aria-label={navigationLabel}>
        {children}
      </nav>
    </>
  )
}

export function SpecialtyMenu({
  label,
  links,
  open,
  onToggle,
  onClose,
  buttonRef,
}: {
  label: string
  links: SiteLink[]
  open: boolean
  onToggle: () => void
  onClose: () => void
  buttonRef: RefObject<HTMLButtonElement | null>
}) {
  return (
    <div className={`specialty-menu${open ? ' specialty-menu-open' : ''}`}>
      <button
        className="nav-link specialty-menu-trigger"
        type="button"
        aria-expanded={open}
        aria-controls={specialtiesId}
        onClick={onToggle}
        ref={buttonRef}
      >
        {label}<span aria-hidden="true">⌄</span>
      </button>
      <div id={specialtiesId} className="specialty-menu-panel" hidden={!open}>
        <SpecialtyGrid>
          {links.map((link) => <SpecialtyCard key={link.id} link={link} onClick={onClose} />)}
        </SpecialtyGrid>
      </div>
    </div>
  )
}

export function Header({
  language,
  homeHref,
  spanishHref,
  englishHref,
  siteLinks,
  specialtyLinks,
  specialtyLabel,
  appointmentHref,
  appointmentLabel,
  languageLabel,
  navigationLabel,
  menuLabel,
  closeMenuLabel,
}: {
  language: Language
  homeHref: string
  spanishHref: string
  englishHref: string
  siteLinks: SiteLink[]
  specialtyLinks: SiteLink[]
  specialtyLabel: string
  appointmentHref: string
  appointmentLabel: string
  languageLabel: string
  navigationLabel: string
  menuLabel: string
  closeMenuLabel: string
}) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [specialtiesOpen, setSpecialtiesOpen] = useState(false)
  const headerRef = useRef<HTMLElement>(null)
  const mobileButtonRef = useRef<HTMLButtonElement>(null)
  const specialtyButtonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== 'Escape') return
      if (specialtiesOpen) {
        setSpecialtiesOpen(false)
        specialtyButtonRef.current?.focus()
      } else if (menuOpen) {
        setMenuOpen(false)
        mobileButtonRef.current?.focus()
      }
    }

    function handlePointerDown(event: PointerEvent) {
      if (!headerRef.current?.contains(event.target as Node)) {
        setMenuOpen(false)
        setSpecialtiesOpen(false)
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    document.addEventListener('pointerdown', handlePointerDown)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.removeEventListener('pointerdown', handlePointerDown)
    }
  }, [menuOpen, specialtiesOpen])

  const closeNavigation = () => {
    setMenuOpen(false)
    setSpecialtiesOpen(false)
  }

  return (
    <header className="site-header" ref={headerRef}>
      <BrandMark href={homeHref} language={language} />
      <MobileNavigation
        menuOpen={menuOpen}
        onToggle={() => setMenuOpen((value) => !value)}
        navigationLabel={navigationLabel}
        menuLabel={menuLabel}
        closeLabel={closeMenuLabel}
        buttonRef={mobileButtonRef}
      >
        {siteLinks.map((link) => <NavLink key={link.id} link={link} onClick={closeNavigation} />)}
        <SpecialtyMenu
          label={specialtyLabel}
          links={specialtyLinks}
          open={specialtiesOpen}
          onToggle={() => setSpecialtiesOpen((value) => !value)}
          onClose={closeNavigation}
          buttonRef={specialtyButtonRef}
        />
        <LanguageSwitcher language={language} spanishHref={spanishHref} englishHref={englishHref} label={languageLabel} />
        <Button href={appointmentHref} className="button-small" >
          {appointmentLabel}<span aria-hidden="true"> ↗</span>
        </Button>
      </MobileNavigation>
    </header>
  )
}

export function BlogGrid({ children }: { children: ReactNode }) {
  return <div className="archive-list blog-grid">{children}</div>
}

export type Testimonial = {
  id: string
  name: string
  quote: string
  verified: string
}

export function TestimonialsGrid({ reviews }: { reviews: Testimonial[] }) {
  return (
    <div className="testimonial-grid">
      {reviews.map((review) => <TestimonialCard key={review.id} {...review} />)}
    </div>
  )
}

export function TestimonialsMount({ html, reviews }: { html: string; reviews: Testimonial[] }) {
  const containerRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const placeholder = containerRef.current?.querySelector<HTMLElement>('.testimonial-cards-placeholder')
    if (!placeholder) return
    const root = createRoot(placeholder)
    root.render(<TestimonialsGrid reviews={reviews} />)
    return () => root.unmount()
  }, [html])

  return (
    <div className="homepage-content" ref={containerRef}>
      <article className="source-content" dangerouslySetInnerHTML={{ __html: html }} />
    </div>
  )
}

export function ContactDetails({
  addressLabel,
  address,
  emailLabel,
  email,
  phoneLabel,
  phones,
}: {
  addressLabel: string
  address: string
  emailLabel: string
  email: string
  phoneLabel: string
  phones: string[]
}) {
  return (
    <dl className="contact-details">
      <ContactDetail label={addressLabel} value={address} />
      <ContactDetail label={emailLabel} value={email} href={`mailto:${email}`} />
      {phones.map((phone) => <ContactDetail key={phone} label={phoneLabel} value={phone} href={`tel:${phone.replace(/[^\d+]/g, '')}`} />)}
    </dl>
  )
}

export function ContactForm({ language }: { language: Language }) {
  const form = copy[language].contactForm

  return (
    <div className="contact-form" role="group" aria-label={form.formLabel}>
      <div className="contact-form-fields">
        <FormField id="form-field-name" label={form.name}>
          <Input id="form-field-name" name="form_fields[name]" placeholder={form.namePlaceholder} />
        </FormField>
        <FormField id="form-field-email" label={form.email}>
          <Input id="form-field-email" name="form_fields[email]" type="email" placeholder={form.emailPlaceholder} required />
        </FormField>
        <FormField id="form-field-message" label={form.city}>
          <Input id="form-field-message" name="form_fields[message]" placeholder={form.cityPlaceholder} />
        </FormField>
        <FormField id="form-field-field_1878bdf" label={form.service}>
          <Select id="form-field-field_1878bdf" name="form_fields[field_1878bdf]" options={form.services} />
        </FormField>
        <FormField id="form-field-field_482f091" label={form.message}>
          <TextArea id="form-field-field_482f091" name="form_fields[field_482f091]" placeholder={form.messagePlaceholder} />
        </FormField>
        <div className="contact-form-acceptance">
          <Checkbox id="form-field-field_d97b871" name="form_fields[field_d97b871]" />
          <FormLabel htmlFor="form-field-field_d97b871">{form.privacy}</FormLabel>
        </div>
        <button className="contact-form-submit" type="button">{form.submit}</button>
      </div>
    </div>
  )
}

export function ContactFormMount({ html, language }: { html: string; language: Language }) {
  const containerRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const placeholder = containerRef.current?.querySelector<HTMLElement>('.contact-form-placeholder')
    if (!placeholder) return
    const root = createRoot(placeholder)
    root.render(<ContactForm language={language} />)
    return () => root.unmount()
  }, [html, language])

  return (
    <div className="contact-page-content" ref={containerRef}>
      <article className="source-content" dangerouslySetInnerHTML={{ __html: html }} />
    </div>
  )
}

export function AppointmentCTA({ href, label }: { href: string; label: string }) {
  return <CtaBanner href={href}>{label}</CtaBanner>
}

export function Footer({
  language,
  homeHref,
  homeSpanishHref,
  homeEnglishHref,
  siteLinks,
  specialtyLinks,
  blogLinks,
  appointmentHref,
  appointmentLabel,
  footerLabel,
  footerNavigationLabel,
  backToTopLabel,
  addressLabel,
  address,
  emailLabel,
  email,
  phoneLabel,
  phones,
}: {
  language: Language
  homeHref: string
  homeSpanishHref: string
  homeEnglishHref: string
  siteLinks: SiteLink[]
  specialtyLinks: SiteLink[]
  blogLinks: SiteLink[]
  appointmentHref: string
  appointmentLabel: string
  footerLabel: string
  footerNavigationLabel: string
  backToTopLabel: string
  addressLabel: string
  address: string
  emailLabel: string
  email: string
  phoneLabel: string
  phones: string[]
}) {
  return (
    <footer className="site-footer">
      <Container className="footer-inner">
        <div className="footer-brand-block">
          <BrandMark href={homeHref} language={language} footer />
          <Text className="footer-tagline">{footerLabel}</Text>
        </div>
        <nav className="footer-group" aria-label={footerNavigationLabel}>
          <SectionHeading>Molara</SectionHeading>
          {siteLinks.map((link) => <a key={link.id} href={link.href}>{link.label}</a>)}
        </nav>
        <nav className="footer-group" aria-label={language === 'es' ? 'Especialidades odontológicas' : 'Dental specialties'}>
          <SectionHeading>{language === 'es' ? 'Especialidades' : 'Specialties'}</SectionHeading>
          {specialtyLinks.map((link) => <a key={link.id} href={link.href}>{link.label}</a>)}
        </nav>
        <nav className="footer-group" aria-label={language === 'es' ? 'Artículos del blog' : 'Blog articles'}>
          <SectionHeading>Blog</SectionHeading>
          {blogLinks.map((link) => <a key={link.id} href={link.href}>{link.label}</a>)}
        </nav>
        <section className="footer-group footer-contact">
          <SectionHeading>{language === 'es' ? 'Contacto' : 'Contact'}</SectionHeading>
          <ContactDetails
            addressLabel={addressLabel}
            address={address}
            emailLabel={emailLabel}
            email={email}
            phoneLabel={phoneLabel}
            phones={phones}
          />
        </section>
        <div className="footer-cta">
          <AppointmentCTA href={appointmentHref} label={appointmentLabel} />
          <a className="back-top" href="#contenido" aria-label={backToTopLabel}>↑</a>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Molara</span>
          <span>Bogotá, Colombia</span>
          <span><a href={homeSpanishHref}>ES</a> / <a href={homeEnglishHref}>EN</a></span>
        </div>
      </Container>
    </footer>
  )
}
