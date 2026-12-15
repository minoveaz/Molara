import englishContent from '../data/english-content.json'

const translations = englishContent as Record<string, string>

function normalizeText(value: string) {
  return value.replace(/\s+/g, ' ').trim()
}

function translate(value: string) {
  const normalized = normalizeText(value)
  return translations[normalized]
}

export function translateWordPressHtml(html: string) {
  const template = document.createElement('template')
  template.innerHTML = html

  const roots: Node[] = [template.content]
  template.content.querySelectorAll('template#trustindex-google-widget-html').forEach((item) => {
    if (item instanceof HTMLTemplateElement) roots.push(item.content)
  })

  for (const root of roots) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
    let node = walker.nextNode()
    while (node) {
      const source = node.nodeValue ?? ''
      const translated = translate(source)
      if (translated) {
        const leading = source.match(/^\s*/)?.[0] ?? ''
        const trailing = source.match(/\s*$/)?.[0] ?? ''
        node.nodeValue = `${leading}${translated}${trailing}`
      }
      node = walker.nextNode()
    }
  }

  for (const root of roots) {
    if (!(root instanceof DocumentFragment)) continue
    for (const element of root.querySelectorAll('[alt], [title], [placeholder], [aria-label]')) {
      for (const attribute of ['alt', 'title', 'placeholder', 'aria-label']) {
        const value = element.getAttribute(attribute)
        const translated = value ? translate(value) : undefined
        if (translated) element.setAttribute(attribute, translated)
      }
    }
  }

  return template.innerHTML
}
