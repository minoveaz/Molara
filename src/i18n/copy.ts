export type Language = 'es' | 'en'

export const copy = {
  es: {
    nav: { home: 'Inicio', specialties: 'Especialidades', about: 'Sobre Nosotros', blog: 'Blog', contact: 'Contacto', appointment: 'Agenda tú consulta' },
    language: 'Idioma',
    menu: 'Abrir menú',
    closeMenu: 'Cerrar menú',
    skipToContent: 'Saltar al contenido',
    backToTop: 'Volver arriba',
    mainNavigation: 'Navegación principal',
    footerNavigation: 'Enlaces del sitio',
    readMore: 'Leer más',
    footer: 'Odontología en Bogotá.',
    notFound: 'Página no encontrada',
    metaTitle: 'Molara | Odontología en Bogotá',
    metaDescription: 'Conoce las especialidades odontológicas de Molara en Bogotá.',
  },
  en: {
    nav: { home: 'Home', specialties: 'Specialties', about: 'About Us', blog: 'Blog', contact: 'Contact', appointment: 'Book an appointment' },
    language: 'Language',
    menu: 'Open menu',
    closeMenu: 'Close menu',
    skipToContent: 'Skip to content',
    backToTop: 'Back to top',
    mainNavigation: 'Main navigation',
    footerNavigation: 'Site links',
    readMore: 'Read more',
    footer: 'Dentistry in Bogotá.',
    notFound: 'Page not found',
    metaTitle: 'Molara | Dentistry in Bogotá',
    metaDescription: 'Explore Molara’s dental specialties in Bogotá.',
  },
} as const
