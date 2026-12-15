import type { ElementType, HTMLInputTypeAttribute, ReactNode, RefObject } from 'react'

export type SiteLink = {
  id: string
  href: string
  label: string
}

export function Container({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`container ${className}`.trim()}>{children}</div>
}

export function Button({ href, children, className = '' }: { href: string; children: ReactNode; className?: string }) {
  return <a className={`button ${className}`.trim()} href={href}>{children}</a>
}

export function IconButton({
  children,
  label,
  controls,
  expanded,
  onClick,
  buttonRef,
}: {
  children: ReactNode
  label: string
  controls: string
  expanded: boolean
  onClick: () => void
  buttonRef?: RefObject<HTMLButtonElement | null>
}) {
  return (
    <button
      ref={buttonRef}
      className="icon-button menu-toggle"
      type="button"
      aria-label={label}
      aria-controls={controls}
      aria-expanded={expanded}
      onClick={onClick}
    >
      {children}
    </button>
  )
}

export function TextLink({ href, children, className = '' }: { href: string; children: ReactNode; className?: string }) {
  return <a className={`text-link ${className}`.trim()} href={href}>{children}</a>
}

export function NavLink({
  link,
  current = false,
  onClick,
  className = '',
}: {
  link: SiteLink
  current?: boolean
  onClick?: () => void
  className?: string
}) {
  return (
    <a className={`nav-link ${className}`.trim()} href={link.href} aria-current={current ? 'page' : undefined} onClick={onClick}>
      {link.label}
    </a>
  )
}

export function BrandMark({ href, language, footer = false }: { href: string; language: 'es' | 'en'; footer?: boolean }) {
  return (
    <a
      className={footer ? 'brand-mark footer-brand' : 'brand-mark brand'}
      href={href}
      aria-label={language === 'es' ? 'Molara — inicio' : 'Molara — home'}
    >
      <img src={`${import.meta.env.BASE_URL}images/molara-logo.png`} alt="Molara" width={footer ? 98 : 124} height={footer ? 62 : 78} />
      {!footer && <span>{language === 'es' ? 'Odontología' : 'Dentistry'} <i aria-hidden="true">·</i> Bogotá</span>}
    </a>
  )
}

export function Heading<T extends ElementType = 'h2'>({
  as,
  children,
  className = '',
}: {
  as?: T
  children: ReactNode
  className?: string
}) {
  const Tag = (as ?? 'h2') as ElementType
  return <Tag className={className}>{children}</Tag>
}

export function Text({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <p className={className}>{children}</p>
}

export function FormLabel({ htmlFor, children }: { htmlFor: string; children: ReactNode }) {
  return <label className="form-label" htmlFor={htmlFor}>{children}</label>
}

export function Input({
  id,
  name,
  type = 'text',
  placeholder,
  required = false,
}: {
  id: string
  name: string
  type?: HTMLInputTypeAttribute
  placeholder?: string
  required?: boolean
}) {
  return <input id={id} name={name} type={type} placeholder={placeholder} required={required} />
}

export function TextArea({
  id,
  name,
  placeholder,
  rows = 4,
}: {
  id: string
  name: string
  placeholder?: string
  rows?: number
}) {
  return <textarea id={id} name={name} rows={rows} placeholder={placeholder} />
}

export function Select({
  id,
  name,
  options,
}: {
  id: string
  name: string
  options: readonly { value: string; label: string }[]
}) {
  return (
    <select id={id} name={name}>
      {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
    </select>
  )
}

export function Checkbox({ id, name }: { id: string; name: string }) {
  return <input id={id} name={name} type="checkbox" />
}
