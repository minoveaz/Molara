# Inventario de componentes

Organización Atomic Design de los componentes reutilizables implementados y usados en la demo.

## Átomos

| Componente | Propósito | Páginas donde aparece |
|---|---|---|
| `Button` | Enlace con estilo de botón para la cita y el regreso desde una ruta no encontrada. | Todas las páginas (cita en el encabezado); ruta 404. |
| `IconButton` | Control del menú móvil con estado expandido y relación `aria-controls`. | Todas las páginas. |
| `TextLink` | Enlace de acción y lectura. | Inicio, páginas del sitio y archivos del blog. |
| `NavLink` | Enlaces primarios de navegación y del menú de especialidades. | Todas las páginas; enlaces de especialidad también en Inicio. |
| `Container` | Ancho y alineación compartidos para contenido y pie de página. | Todas las páginas. |
| `BrandMark` | Marca enlazada al inicio, con variante compacta para el pie. | Todas las páginas. |
| `Heading` | Encabezado semántico reutilizado por los títulos de grupo. | Todas las páginas, en el pie. |
| `Text` | Texto descriptivo de marca en el pie. | Todas las paginas. |
| `Input`, `TextArea`, `Select`, `Checkbox`, `FormLabel` | Controles y etiquetas del formulario publicado de contacto. | Contacto. |

## Moleculas

| Componente | Proposito | Paginas donde aparece |
|---|---|---|
| `LanguageSwitcher` | Cambiar el idioma de la ruta actual. | Todas las páginas. |
| `Breadcrumbs` | Indicar la jerarquía y permitir volver a inicio o a la sección padre. | Páginas internas, especialidades, archivos y artículos. |
| `SectionHeading` | Encabezado consistente para grupos del pie de página. | Todas las páginas, en el pie. |
| `FormField` | Agrupar la etiqueta y el control correspondiente. | Contacto. |
| `SpecialtyCard` | Enlace compacto a una especialidad. | Todas las páginas; tarjetas de especialidad en Inicio. |
| `BlogPreviewCard` | Vista breve de un artículo con imagen, título y enlace. | Inicio. |
| `BlogPostCard` | Presentar título, fecha, imagen y extracto de un artículo. | Archivos de categoría y autor. |
| `TestimonialCard` | Mostrar el texto y autor de una reseña publicada. | Inicio. |
| `ContactDetail` | Mostrar dirección, correo y teléfonos con enlaces cuando aplican. | Todas las páginas, en el pie. |
| `CtaBanner` | Enlace destacado a la cita publicada. | Todas las paginas, en el pie. |

## Organismos

| Componente | Proposito | Paginas donde aparece |
|---|---|---|
| `Header` | Marca, navegación principal, menú de especialidades, idioma y cita. | Todas las páginas. |
| `SpecialtyMenu` | Menú desplegable accesible que incluye el índice y las seis especialidades. | Todas las páginas. |
| `MobileNavigation` | Control y panel de navegación para pantallas pequeñas; admite Escape y devuelve el foco al control. | Todas las páginas. |
| `Footer` | Pie responsivo por grupos: sitio, especialidades, blog, contacto y franja inferior. | Todas las páginas. |
| `SpecialtyGrid` | Disposición de los enlaces del menú de especialidades. | Todas las páginas. |
| `BlogGrid` | Lista adaptable de artículos. | Archivos de categoría y autor. |
| `HomeLanding` | Presentación breve con enlaces a especialidades, artículos, reseñas publicadas y contacto. | Inicio. |
| `TestimonialsGrid` | Agrupar reseñas publicadas en tarjetas adaptables. | Inicio. |
| `ContactDetails` | Agrupar los datos de contacto confirmados. | Todas las páginas, en el pie. |
| `ContactForm` | Renderizar los campos publicados del formulario de contacto. | Contacto. |
| `ContactFormMount` | Montar los campos en la ubicación que ocupaba el formulario en el contenido exportado. | Contacto. |
| `AppointmentCTA` | Llamado a la cita que enlaza al destino publicado `https://wa.link/s2ncrr`. | Todas las páginas, en el pie. |

## Layouts

| Componente | Proposito | Paginas donde aparece |
|---|---|---|
| `PublicLayout` | Componer el encabezado, contenido principal y pie de página. | Todas las rutas públicas y 404. |
| `ContentPageLayout` | Envolver páginas informativas generales. | Inicio, Sobre Nosotros, Especialidades y Blog. |
| `SpecialtyPageLayout` | Envolver cada página de especialidad. | Ortodoncia, Estética Dental, Endodoncia, Rehabilitación Oral, Periodoncia y Odontopediatría. |
| `BlogIndexLayout` | Presentar los archivos de publicaciones. | Archivos de categoría y autor. |
| `BlogArticleLayout` | Presentar el título, metadatos, imagen y contenido del artículo. | Cada artículo publicado. |
| `ContactPageLayout` | Envolver el contenido publicado de contacto. | Contacto. |

## Notas de alcance

- En Inicio se muestran tres de las nueve reseñas incluidas en la extracción, sin inventar ni reescribir sus textos.
- El export no conserva un destino o manejador de envío del formulario para el sitio estático; el formulario se presenta con los campos publicados, sin simular una confirmación.
- No se agrega un enlace legal inventado: el formulario menciona la Política de Privacidad, pero no enlaza a ella, y `/politica-de-privacidad/` devuelve 404 en el sitio fuente.
