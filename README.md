# Molara web

Demo multipágina de Molara, construida con React, TypeScript y Vite para GitHub Pages. Mantiene la paleta azul, aqua y marfil, y presenta rutas estáticas independientes para las 22 URL públicas del sitemap de WordPress: 11 páginas, 9 artículos y los archivos de categoría y autor. El build publica las 22 rutas en español y sus equivalentes bajo `/en/`, con HTML directo para carga y actualización de cada URL.

## Contenido y recursos

`src/data/wordpress-content.json` es un snapshot público de las páginas y artículos actuales de `molaraips.com`; no contiene datos de wp-admin. El texto español se renderiza desde el HTML publicado y se cotejó contra la exportación local. El sitio original devuelve el mismo cuerpo de implantes en sus nueve artículos; se conserva tal cual y no se reemplazan esos textos según sus títulos. El artículo de carillas tiene asignada en WordPress una imagen con marca de plantilla PHLOX; se conserva la relación publicada, sin presentarla como fotografía propia de Molara.

Los recursos copiados a `public/images/site/` proceden de `1-molara_web_export` y están asociados a URL de imagen del contenido o a imágenes destacadas de WordPress. Las carpetas originales de exportación y WordPress no se modifican. El contenido externo se sanitiza antes de renderizar; los formularios no tienen backend ni envían datos.

La navegación, los títulos, metadatos y cuerpos de contenido están localizados para ES/EN. Las traducciones están en `src/data/english-content.json` y se aplican únicamente en la presentación; el snapshot español permanece intacto como fuente. Los archivos de categoría y autor muestran extractos publicados de cada entrada.

Las reseñas públicas de Trustindex están incluidas en una plantilla HTML inerte del contenido de inicio. Se extraen solo de esa plantilla identificada y se sanitizan como contenido estático; no se ejecutan scripts ni se cargan widgets externos.

## Desarrollo local

```sh
npm ci
npm run dev
```

## Comprobaciones y build

```sh
npm run typecheck
npm run build
npm run preview
```

`scripts/generate-static-pages.mjs` crea las carpetas de ruta, metadatos canónicos y Open Graph por página, datos estructurados y `sitemap.xml`. GitHub Actions usa `/Molara/` como base de recursos; Vite local utiliza `/`.

## Publicación

El workflow `Deploy GitHub Pages` publica desde `main` usando GitHub Actions. Los cambios se integran primero en `develop`; los PR a `main` deben venir de `develop`. Los workflows `Quality Gate` y `Branch Policy` proporcionan los checks requeridos por las reglas de protección.
