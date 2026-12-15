# Molara web

Demo inicial de Molara, construida con React, TypeScript y Vite para desplegarse en GitHub Pages. El diseño y la estructura parten de la web pública extraída de WordPress; se han incorporado únicamente el logotipo y una fotografía del equipo. La exportación original permanece fuera de este repositorio.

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

El build de GitHub Actions usa `/Molara/` como base de recursos. En local, Vite utiliza `/`.

## Idiomas y SEO

La página ofrece español (Colombia) e inglés en rutas estáticas (`/` y `/en/`). `src/components/Seo.tsx` mantiene title, descripción, canonical, Open Graph, Twitter Cards y hreflang; el script `scripts/create-en-page.mjs` genera el HTML inglés con metadatos indexables. `public/robots.txt` y `public/sitemap.xml` completan el SEO técnico inicial.

## Publicación

El workflow `Deploy GitHub Pages` publica desde `main` usando GitHub Actions. Los cambios se integran primero en `develop`; los PR a `main` deben venir de `develop`. Los workflows `Quality Gate` y `Branch Policy` proporcionan los checks requeridos por las reglas de protección.

## Antes de publicar contenido final

Validar con Molara el texto clínico, los nombres de tratamientos, imágenes, disponibilidad de servicios, datos de contacto, horarios, ubicación y cualquier afirmación institucional. La demo no incluye formulario de citas ni seguimiento/analítica.