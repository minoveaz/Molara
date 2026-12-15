import { useEffect, useState } from 'react'
import Seo from '../components/Seo'
import { copy, type Language } from '../i18n/copy'

function getLanguage(): Language {
  return window.location.pathname.replace(/\/$/, '').endsWith('/en') || new URLSearchParams(window.location.search).get('lang') === 'en' ? 'en' : 'es'
}

function App() {
  const [language, setLanguage] = useState<Language>(getLanguage)
  const [menuOpen, setMenuOpen] = useState(false)
  const text = copy[language]

  useEffect(() => {
    const onPopState = () => setLanguage(getLanguage())
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  function changeLanguage(nextLanguage: Language) {
    if (nextLanguage === language) return
    const nextPath = nextLanguage === 'en' ? `${import.meta.env.BASE_URL}en/` : import.meta.env.BASE_URL
    window.history.pushState({}, '', nextPath)
    setLanguage(nextLanguage)
    setMenuOpen(false)
  }

  function closeMenu() {
    setMenuOpen(false)
  }

  return (
    <>
      <Seo language={language} title={text.metaTitle} description={text.metaDescription} />
      <a className="skip-link" href="#contenido">{language === 'es' ? 'Saltar al contenido' : 'Skip to content'}</a>
      <header className="site-header">
        <a className="brand" href={`${import.meta.env.BASE_URL}#inicio`} aria-label={language === 'es' ? 'Molara — inicio' : 'Molara — home'} onClick={closeMenu}>
          <img src={`${import.meta.env.BASE_URL}images/molara-logo.png`} alt="Molara" width="124" height="78" />
          <span>{language === 'es' ? 'Odontología' : 'Dentistry'} <i>·</i> Bogotá</span>
        </a>
        <button className="menu-toggle" type="button" aria-expanded={menuOpen} aria-label={menuOpen ? text.closeMenu : text.menu} onClick={() => setMenuOpen(!menuOpen)}>
          <span /><span /><span />
        </button>
        <nav className={menuOpen ? 'navigation navigation-open' : 'navigation'} aria-label={language === 'es' ? 'Navegación principal' : 'Main navigation'}>
          <a href="#especialidades" onClick={closeMenu}>{text.nav.specialties}</a>
          <a href="#nosotros" onClick={closeMenu}>{text.nav.about}</a>
          <a href="#contacto" onClick={closeMenu}>{text.nav.contact}</a>
          <div className="language-switch" aria-label={text.language}>
            <button type="button" className={language === 'es' ? 'language-active' : ''} aria-pressed={language === 'es'} onClick={() => changeLanguage('es')}>ES</button>
            <span aria-hidden="true">/</span>
            <button type="button" className={language === 'en' ? 'language-active' : ''} aria-pressed={language === 'en'} onClick={() => changeLanguage('en')}>EN</button>
          </div>
          <a className="button button-small" href="#contacto" onClick={closeMenu}>{text.nav.appointment}<span aria-hidden="true"> ↗</span></a>
        </nav>
      </header>
      <main id="contenido">
        <section className="hero" id="inicio">
          <div className="hero-copy">
            <p className="eyebrow"><span className="eyebrow-line" />{text.hero.eyebrow}</p>
            <h1>{text.hero.title}</h1>
            <p className="hero-description">{text.hero.body}</p>
            <a className="button" href="#especialidades">{text.hero.action}<span aria-hidden="true"> ↓</span></a>
            <p className="hero-note"><span aria-hidden="true">✳</span>{text.hero.note}</p>
          </div>
          <div className="hero-image-wrap">
            <img className="hero-image" src={`${import.meta.env.BASE_URL}images/molara-team.jpg`} alt={language === 'es' ? 'Equipo de Molara en el consultorio' : 'The Molara team at the clinic'} width="1600" height="900" fetchPriority="high" />
            <div className="image-caption"><span>01</span><span>{language === 'es' ? 'Una sonrisa, muchas especialidades' : 'One smile, many specialties'}</span></div>
          </div>
          <span className="hero-mark" aria-hidden="true">M.</span>
        </section>
        <section className="intro section-pad" aria-labelledby="intro-title">
          <p className="eyebrow">{text.intro.kicker}</p>
          <div className="intro-content"><h2 id="intro-title">{text.intro.title}<span>.</span></h2><p>{text.intro.body}</p></div>
          <div className="intro-rule"><span /><span>{language === 'es' ? 'Cuidado oral en Bogotá' : 'Oral care in Bogotá'}</span><span /></div>
        </section>
        <section className="services section-pad" id="especialidades" aria-labelledby="services-title">
          <div className="section-heading"><div><p className="eyebrow">{text.services.kicker}</p><h2 id="services-title">{text.services.title}</h2></div><p>{text.services.body}</p></div>
          <div className="service-grid">{text.services.items.map((service, index) => (
            <article className="service-card" key={service.name}><span className="service-number">0{index + 1}</span><span className="service-arrow" aria-hidden="true">↗</span><h3>{service.name}</h3><p>{service.text}</p></article>
          ))}</div>
        </section>
        <section className="about section-pad" id="nosotros" aria-labelledby="about-title">
          <div className="about-label"><span className="about-symbol" aria-hidden="true">✳</span><span>{text.about.kicker}</span></div>
          <div className="about-copy"><h2 id="about-title">{text.about.title}</h2><p>{text.about.body}</p><a className="text-link" href="#contacto">{text.about.action}<span aria-hidden="true"> ↗</span></a></div>
          <div className="about-phrase">{language === 'es' ? 'Juntos construimos sonrisas' : 'Together, we build smiles'}<span>✳</span></div>
        </section>
        <section className="contact section-pad" id="contacto" aria-labelledby="contact-title">
          <div><p className="eyebrow">{text.contact.kicker}</p><h2 id="contact-title">{text.contact.title}</h2></div>
          <div className="contact-note"><p>{text.contact.body}</p><span className="pending-badge"><span />{text.contact.status}</span></div>
        </section>
      </main>
      <footer className="site-footer">
        <a className="footer-brand" href={`${import.meta.env.BASE_URL}#inicio`}><img src={`${import.meta.env.BASE_URL}images/molara-logo.png`} alt="Molara" width="98" height="62" /></a>
        <p>{text.footer}</p><a className="back-top" href="#inicio" aria-label={text.backToTop}>↑</a>
        <div className="footer-bottom"><span>© {new Date().getFullYear()} Molara</span><span>Bogotá, Colombia</span><span>ES / EN</span></div>
      </footer>
    </>
  )
}

export default App