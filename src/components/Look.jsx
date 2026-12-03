import { COLORS } from '../data/products'
import { productPhotoBase, useExistingPhoto } from '../lib/photos'

function Garment({ category }) {
  const common = {
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.4,
    strokeLinejoin: 'round',
    strokeLinecap: 'round',
  }

  if (category === 'Bottoms') {
    return (
      <svg viewBox="0 0 200 260" aria-hidden="true">
        <path
          {...common}
          d="M62 48h76l8 168-28 4-10-112-8 112-28-4 8-168z"
        />
        <path {...common} d="M78 48c8 14 36 14 44 0" />
      </svg>
    )
  }

  if (category === 'Sets') {
    return (
      <svg viewBox="0 0 200 260" aria-hidden="true">
        <path {...common} d="M48 58h40l6 78H42z" />
        <path {...common} d="M58 58c6 10 24 10 30 0" />
        <path {...common} d="M108 96h52l6 112-18 3-8-70-6 70-18-3z" />
      </svg>
    )
  }

  if (category === 'Layers') {
    return (
      <svg viewBox="0 0 200 260" aria-hidden="true">
        <path
          {...common}
          d="M40 78l28-22 32 16 32-16 28 22-16 28v96H56V106z"
        />
        <path {...common} d="M100 72v130" />
      </svg>
    )
  }

  if (category === 'Accessories') {
    return (
      <svg viewBox="0 0 200 260" aria-hidden="true">
        <path {...common} d="M58 78h84l10 112H48z" />
        <path {...common} d="M70 78c0-18 60-18 60 0" />
        <path {...common} d="M78 124h44" />
      </svg>
    )
  }

  return (
    <svg viewBox="0 0 200 260" aria-hidden="true">
      <path
        {...common}
        d="M78 46c8-12 36-12 44 0l18 28-16 10-6-16-6 96H88l-6-96-6 16-16-10z"
      />
    </svg>
  )
}

export default function Look({
  slug,
  name,
  color,
  category = 'Tops',
  variant = 0,
  caption,
  decorative = false,
  className = '',
}) {
  const hex = COLORS[color] || '#8FB4C9'
  const viewName = ['front', 'cloth detail', 'folded'][variant] || 'front'
  const label = `${name} in ${color}, ${viewName}`
  const photo = useExistingPhoto(productPhotoBase(slug, color, variant))
  const accessibleName = caption ? `${label}. ${caption}` : label

  return (
    <div
      className={`look look--v${variant} ${photo ? 'look--photo' : ''} ${className}`.trim()}
      style={{ '--swatch': hex }}
      role={decorative || photo ? undefined : 'img'}
      aria-hidden={decorative ? true : undefined}
      aria-label={decorative || photo ? undefined : accessibleName}
    >
      {photo ? (
        <img src={photo} alt={decorative ? '' : accessibleName} />
      ) : null}
      {!photo && variant === 0 && (
        <span className="look__garment">
          <Garment category={category} />
        </span>
      )}
      {!photo && variant === 1 && <span className="look__weave" aria-hidden="true" />}
      {!photo && variant === 2 && (
        <span className="look__stack" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
      )}
      {caption ? <span className="look__caption">{caption}</span> : null}
    </div>
  )
}
