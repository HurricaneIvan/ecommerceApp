import { Link } from 'react-router-dom'

interface HeroProps {
  eyebrow?: string
  title: string
  subtitle?: string
  theme?: 'light' | 'dark'
  primary?: { label: string; to: string }
  secondary?: { label: string; to: string }
  image?: string
}

// The classic Apple hero: centered eyebrow + oversized headline + a pair of
// text links, over a full-bleed product image. `theme` flips text colour for
// light vs dark imagery.
export default function Hero({
  eyebrow,
  title,
  subtitle,
  theme = 'dark',
  primary,
  secondary,
  image,
}: HeroProps) {
  return (
    <section
      className={`hero hero--${theme}`}
      style={image ? { backgroundImage: `url(${image})` } : undefined}
    >
      <div className="hero__content">
        {eyebrow && <p className="hero__eyebrow">{eyebrow}</p>}
        <h1 className="hero__title">{title}</h1>
        {subtitle && <p className="hero__subtitle">{subtitle}</p>}
        <div className="hero__actions">
          {primary && (
            <Link to={primary.to} className="link-cta">
              {primary.label}
            </Link>
          )}
          {secondary && (
            <Link to={secondary.to} className="link-cta link-cta--plain">
              {secondary.label}
            </Link>
          )}
        </div>
      </div>
    </section>
  )
}
