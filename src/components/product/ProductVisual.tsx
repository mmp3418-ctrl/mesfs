import { Droplets, Filter, Fuel, Gauge, Wrench } from 'lucide-react'
import type { Product } from '@/types'

const accentMap = {
  brand: 'from-brand/20 via-canvas to-brand-gold/10',
  gold: 'from-brand-gold/25 via-canvas to-precision/15',
  precision: 'from-precision/30 via-canvas to-brand/10',
} as const

const iconColor = {
  brand: 'text-brand',
  gold: 'text-brand-gold',
  precision: 'text-charcoal',
} as const

function ProductIcon({
  category,
  accent,
}: {
  category: Product['category']
  accent: Product['imageAccent']
}) {
  const className = `size-10 ${iconColor[accent]}`
  switch (category) {
    case 'oils':
      return <Droplets className={className} strokeWidth={1.75} />
    case 'filters':
      return <Filter className={className} strokeWidth={1.75} />
    case 'fluids':
      return <Fuel className={className} strokeWidth={1.75} />
    case 'services':
      return <Wrench className={className} strokeWidth={1.75} />
    default:
      return <Gauge className={className} strokeWidth={1.75} />
  }
}

interface ProductVisualProps {
  product: Product
  size?: 'sm' | 'md' | 'lg'
}

export function ProductVisual({ product, size = 'md' }: ProductVisualProps) {
  const height =
    size === 'sm' ? 'h-24' : size === 'lg' ? 'h-56 md:h-72' : 'h-40'

  if (product.imageUrl) {
    return (
      <div
        className={`relative ${height} w-full overflow-hidden rounded-lg border border-border-subtle bg-surface-muted`}
      >
        <img
          src={product.imageUrl}
          alt=""
          className="h-full w-full object-cover"
          loading="lazy"
          onError={(e) => {
            e.currentTarget.style.display = 'none'
          }}
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-obsidian/20 to-transparent" />
      </div>
    )
  }

  return (
    <div
      className={`relative flex ${height} w-full items-center justify-center overflow-hidden rounded-lg border border-border-subtle bg-gradient-to-br ${accentMap[product.imageAccent]}`}
      aria-hidden
    >
      <div
        className="absolute inset-0 opacity-70"
        style={{
          background:
            'radial-gradient(circle at 30% 25%, rgba(255,208,0,0.22), transparent 45%), radial-gradient(circle at 75% 70%, rgba(255,106,0,0.14), transparent 40%)',
        }}
      />
      <div className="absolute inset-0 industrial-grid opacity-25" />
      <div className="relative flex flex-col items-center gap-2">
        <div className="rounded-full border border-border-subtle bg-canvas/80 p-3 shadow-sm backdrop-blur-sm">
          <ProductIcon category={product.category} accent={product.imageAccent} />
        </div>
        {product.specs.viscosity ? (
          <span className="rounded-sm bg-obsidian px-2.5 py-1 font-mono text-xs font-semibold tracking-wide text-precision">
            {product.specs.viscosity}
          </span>
        ) : (
          <span className="rounded-sm bg-obsidian px-2.5 py-1 text-xs font-semibold text-canvas">
            {product.specs.volume}
          </span>
        )}
      </div>
    </div>
  )
}
