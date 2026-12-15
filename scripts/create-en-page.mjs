import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

const source = await readFile(join('dist', 'index.html'), 'utf8')
const englishUrl = 'https://minoveaz.github.io/Molara/en/'
const spanishUrl = 'https://minoveaz.github.io/Molara/'
const replacements = [
  [/\<html lang="es-CO"\>/, '<html lang="en">'],
  [/\<meta name="description" content="[^"]*" \/\>/, '<meta name="description" content="Explore Molara’s dental specialties and a new digital experience for patients in Bogotá." />'],
  [/\<meta property="og:title" content="[^"]*" \/\>/, '<meta property="og:title" content="Molara | Dental care in Bogotá" />'],
  [/\<meta property="og:description" content="[^"]*" \/\>/, '<meta property="og:description" content="Explore Molara’s dental specialties in Bogotá." />'],
  [/\<meta property="og:url" content="[^"]*" \/\>/, `<meta property="og:url" content="${englishUrl}" />`],
  [/\<meta name="twitter:title" content="[^"]*" \/\>/, '<meta name="twitter:title" content="Molara | Dental care in Bogotá" />'],
  [/\<meta name="twitter:description" content="[^"]*" \/\>/, '<meta name="twitter:description" content="Explore Molara’s dental specialties in Bogotá." />'],
  [/\<link rel="canonical" href="[^"]*" \/\>/, `<link rel="canonical" href="${englishUrl}" />`],
  [/\<link rel="alternate" hreflang="es-CO" href="[^"]*" \/\>/, `<link rel="alternate" hreflang="es-CO" href="${spanishUrl}" />`],
  [/\<link rel="alternate" hreflang="en" href="[^"]*" \/\>/, `<link rel="alternate" hreflang="en" href="${englishUrl}" />`],
  [/\<link rel="alternate" hreflang="x-default" href="[^"]*" \/\>/, `<link rel="alternate" hreflang="x-default" href="${spanishUrl}" />`],
  [/\<title\>[^<]*\<\/title\>/, '<title>Molara | Dental care in Bogotá</title>'],
]

const localized = replacements.reduce((html, [pattern, replacement]) => html.replace(pattern, replacement), source)
if (localized === source || !localized.includes('<html lang="en">') || !localized.includes(`href="${englishUrl}"`)) {
  throw new Error('Unable to generate the English page from the Vite build output.')
}

const outputDirectory = join('dist', 'en')
await mkdir(outputDirectory, { recursive: true })
await writeFile(join(outputDirectory, 'index.html'), localized)