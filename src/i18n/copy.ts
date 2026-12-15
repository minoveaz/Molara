export type Language = 'es' | 'en'

export const copy = {
  es: {
    nav: { specialties: 'Especialidades', about: 'Nosotros', contact: 'Contacto', appointment: 'Conversemos' },
    hero: {
      eyebrow: 'Odontología en Bogotá',
      title: 'Cuidamos cada sonrisa, con una mirada integral.',
      body: 'Explora las especialidades de Molara y conoce una propuesta digital pensada para acompañarte en cada etapa de tu cuidado oral.',
      action: 'Conoce nuestras especialidades', note: 'Información de servicios basada en el sitio actual de Molara.',
    },
    intro: { kicker: 'Molara', title: 'Juntos construimos sonrisas', body: 'Un espacio para conocer las áreas de atención odontológica de Molara y encontrar la información que necesitas antes de dar el siguiente paso.' },
    services: {
      kicker: 'Áreas de atención', title: 'Especialidades para cada sonrisa',
      body: 'Conoce las especialidades presentes en la oferta actual de Molara. Los detalles de cada tratamiento se confirmarán antes de publicar la versión final.',
      items: [
        { name: 'Estética dental', text: 'Alternativas para el cuidado estético de la sonrisa.' },
        { name: 'Ortodoncia', text: 'Información sobre opciones para alinear la sonrisa.' },
        { name: 'Periodoncia', text: 'Atención especializada en el cuidado de las encías.' },
        { name: 'Endodoncia', text: 'Tratamientos enfocados en el interior del diente.' },
        { name: 'Rehabilitación oral', text: 'Opciones para recuperar función y armonía oral.' },
        { name: 'Odontopediatría', text: 'Atención odontológica para niñas y niños.' },
      ],
    },
    about: {
      kicker: 'Una experiencia cercana', title: 'Atención que empieza por escucharte',
      body: 'La web actual de Molara describe un trabajo coordinado entre distintas especialidades y una comunicación continua con cada paciente. Esta demo organiza esa información en una experiencia clara y accesible.',
      action: 'Ver contacto',
    },
    contact: {
      kicker: 'Contacto', title: 'Estamos preparando el próximo paso',
      body: 'Los datos de contacto, horarios y canales para agendar se añadirán cuando hayan sido confirmados por Molara.',
      status: 'Información de contacto pendiente de validación.',
    },
    footer: 'Demo inicial. El contenido clínico y los datos de contacto deben validarse antes de publicar.',
    language: 'Idioma', menu: 'Abrir menú', closeMenu: 'Cerrar menú', backToTop: 'Volver arriba',
    metaTitle: 'Molara | Odontología en Bogotá',
    metaDescription: 'Conoce las especialidades odontológicas de Molara y explora una nueva experiencia digital para pacientes en Bogotá.',
  },
  en: {
    nav: { specialties: 'Specialties', about: 'About', contact: 'Contact', appointment: 'Get in touch' },
    hero: {
      eyebrow: 'Dental care in Bogotá',
      title: 'Every smile deserves a thoughtful, complete approach.',
      body: 'Explore Molara’s dental specialties and a digital experience designed to guide you through every stage of your oral care.',
      action: 'Explore our specialties', note: 'Service information based on Molara’s current website.',
    },
    intro: { kicker: 'Molara', title: 'Together, we build smiles', body: 'A place to explore Molara’s dental care areas and find the information you need before taking the next step.' },
    services: {
      kicker: 'Care areas', title: 'Specialties for every smile',
      body: 'Explore the specialties listed in Molara’s current service offering. Treatment details will be confirmed before the final website is published.',
      items: [
        { name: 'Aesthetic dentistry', text: 'Options for the aesthetic care of your smile.' },
        { name: 'Orthodontics', text: 'Information about options to align your smile.' },
        { name: 'Periodontics', text: 'Specialized care for gum health.' },
        { name: 'Endodontics', text: 'Treatments focused on the inside of the tooth.' },
        { name: 'Oral rehabilitation', text: 'Options to restore oral function and harmony.' },
        { name: 'Pediatric dentistry', text: 'Dental care for children.' },
      ],
    },
    about: {
      kicker: 'A thoughtful experience', title: 'Care that starts with listening',
      body: 'Molara’s current website describes coordination across specialties and ongoing communication with each patient. This demo brings that information together in a clear, accessible experience.',
      action: 'Contact information',
    },
    contact: {
      kicker: 'Contact', title: 'We’re preparing the next step',
      body: 'Contact details, opening hours and appointment channels will be added once confirmed by Molara.',
      status: 'Contact information pending verification.',
    },
    footer: 'Initial demo. Clinical content and contact details must be verified before publication.',
    language: 'Language', menu: 'Open menu', closeMenu: 'Close menu', backToTop: 'Back to top',
    metaTitle: 'Molara | Dental care in Bogotá',
    metaDescription: 'Explore Molara’s dental specialties and a new digital experience for patients in Bogotá.',
  },
} as const