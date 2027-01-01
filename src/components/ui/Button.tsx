import type { ReactNode } from 'react'

type ButtonProps = {
  children: ReactNode
  href?: string
  variant?: 'solid' | 'outline'
  /** Link opens in a new tab (target=_blank rel=noopener noreferrer). */
  external?: boolean
} & React.ButtonHTMLAttributes<HTMLButtonElement>

export function Button({ children, href, variant = 'solid', external, ...rest }: ButtonProps) {
  const cls = `inline-flex items-center gap-2 rounded-pill px-6 py-3 font-body text-sm font-medium transition-all duration-300 ${variant === 'solid'
      ? 'bg-brand-green text-bg hover:bg-brand-teal'
      : 'border border-brand-green text-brand-green hover:bg-brand-green hover:text-bg'
    }`

  if (href) {
    return (
      <a
        href={href}
        target={external ? '_blank' : undefined}
        rel={external ? 'noopener noreferrer' : undefined}
        className={cls}
      >
        {children}
      </a>
    )
  }
  return (
    <button type="button" className={cls} {...rest}>
      {children}
    </button>
  )
}
