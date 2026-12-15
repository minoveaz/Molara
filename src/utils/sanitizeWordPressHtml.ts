type SanitizerContext = {
  resolveAsset: (url: string) => string | undefined
  resolveHref: (url: string) => string
}

const allowedTags = new Set([
  'a', 'address', 'article', 'aside', 'b', 'blockquote', 'br', 'button', 'caption', 'div', 'em',
  'figcaption', 'figure', 'footer', 'form', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'header',
  'hr', 'i', 'img', 'input', 'label', 'li', 'main', 'nav', 'ol', 'option', 'p', 'section',
  'select', 'small', 'span', 'strong', 'sub', 'sup', 'table', 'tbody', 'td', 'textarea',
  'th', 'thead', 'tr', 'ul',
])
const blockedTags = new Set(['embed', 'iframe', 'object', 'script', 'style', 'svg', 'template'])
const voidTags = new Set(['br', 'hr', 'img', 'input'])

function copyNode(node: Node, document: Document, context: SanitizerContext): Node | null {
  if (node.nodeType === Node.TEXT_NODE) return document.createTextNode(node.textContent ?? '')
  if (!(node instanceof Element)) return null

  const tag = node.tagName.toLowerCase()
  if (tag === 'template') {
    if (node.id !== 'trustindex-google-widget-html' || !(node instanceof HTMLTemplateElement)) return null
    const fragment = document.createDocumentFragment()
    node.content.childNodes.forEach((child) => {
      const cleanChild = copyNode(child, document, context)
      if (cleanChild) fragment.append(cleanChild)
    })
    return fragment
  }
  if (blockedTags.has(tag)) return null
  if (tag === 'input' && node.getAttribute('type')?.toLowerCase() === 'hidden') return null
  if (!allowedTags.has(tag)) {
    const fragment = document.createDocumentFragment()
    node.childNodes.forEach((child) => {
      const cleanChild = copyNode(child, document, context)
      if (cleanChild) fragment.append(cleanChild)
    })
    return fragment
  }

  const outputTag = tag === 'form' ? 'div' : tag
  const cleanElement = document.createElement(outputTag)
  for (const attribute of Array.from(node.attributes)) {
    const name = attribute.name.toLowerCase()
    const value = attribute.value
    if (name === 'class' && /^[a-zA-Z0-9_\-\s]+$/.test(value)) cleanElement.setAttribute('class', value)
    if (name === 'id' && /^[a-zA-Z0-9_\-:.]+$/.test(value)) cleanElement.id = value
    if (name.startsWith('aria-') || name === 'role') cleanElement.setAttribute(name, value)
    if (['alt', 'title', 'width', 'height', 'loading', 'decoding', 'colspan', 'rowspan', 'placeholder'].includes(name)) {
      cleanElement.setAttribute(name, value)
    }
    if (name === 'href' && tag === 'a' && /^(https?:\/\/|mailto:|tel:|#|\/(?!\/))/i.test(value)) {
      cleanElement.setAttribute('href', context.resolveHref(value))
    }
    if (name === 'target' && tag === 'a' && value === '_blank') {
      cleanElement.setAttribute('target', '_blank')
      cleanElement.setAttribute('rel', 'noopener noreferrer')
    }
    if (name === 'type' && tag === 'input') {
      const inputType = ['email', 'tel', 'text', 'checkbox', 'radio', 'date'].includes(value) ? value : 'text'
      cleanElement.setAttribute('type', inputType)
    }
  }
  if (tag === 'button') cleanElement.setAttribute('type', 'button')
  if (tag === 'img') {
    const source = node.getAttribute('data-src') || node.getAttribute('src') || ''
    const localSource = context.resolveAsset(source)
    if (localSource) cleanElement.setAttribute('src', localSource)
    if (!node.hasAttribute('loading')) cleanElement.setAttribute('loading', 'lazy')
    if (!node.hasAttribute('decoding')) cleanElement.setAttribute('decoding', 'async')
  }

  if (!voidTags.has(tag)) {
    node.childNodes.forEach((child) => {
      const cleanChild = copyNode(child, document, context)
      if (cleanChild) cleanElement.append(cleanChild)
    })
  }
  return cleanElement
}

export function sanitizeWordPressHtml(html: string, context: SanitizerContext) {
  const parsed = new DOMParser().parseFromString(html, 'text/html')
  const output = document.createElement('div')
  parsed.body.childNodes.forEach((node) => {
    const cleanNode = copyNode(node, document, context)
    if (cleanNode) output.append(cleanNode)
  })
  return output.innerHTML
}
