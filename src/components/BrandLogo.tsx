import { useState } from 'react'

type LogoSize = 'sm' | 'md' | 'lg'

interface BrandLogoProps {
  size?: LogoSize
  className?: string
  /** Soft light plate behind the JPEG for contrast on dark panels (footer). */
  onDark?: boolean
}

const SIZE_BOX: Record<LogoSize, string> = {
  sm: 'h-9 w-9',
  md: 'h-11 w-11 sm:h-12 sm:w-12',
  lg: 'h-16 w-16 sm:h-20 sm:w-20',
}

const SIZE_IMG: Record<LogoSize, string> = {
  sm: 'h-8 w-8',
  md: 'h-10 w-10 sm:h-11 sm:w-11',
  lg: 'h-14 w-14 sm:h-16 sm:w-16',
}

function EmblemFallback({ size }: { size: LogoSize }) {
  return (
    <span
      className={`relative inline-flex ${SIZE_BOX[size]} items-center justify-center overflow-hidden rounded-md bg-gradient-to-br from-brand via-brand-gold to-precision shadow-[0_6px_16px_-6px_rgba(255,106,0,0.55)]`}
      aria-hidden
    >
      <span className="absolute inset-[18%] rounded-sm border-2 border-obsidian/25" />
      <span className="relative size-[28%] rounded-full bg-obsidian/90 ring-2 ring-precision" />
    </span>
  )
}

export function BrandLogo({
  size = 'md',
  className = '',
  onDark = false,
}: BrandLogoProps) {
  const [failed, setFailed] = useState(false)

  if (failed) {
    return (
      <span className={`inline-flex shrink-0 ${className}`}>
        <EmblemFallback size={size} />
      </span>
    )
  }

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-md ${SIZE_BOX[size]} ${
        onDark
          ? 'bg-white ring-1 ring-white/20 shadow-sm'
          : 'bg-white/95 ring-1 ring-border-subtle shadow-sm dark:bg-white dark:ring-white/15'
      } ${className}`}
    >
      <img
        src="/logo.jpeg"
        alt="المصفاة | Al-Masfah"
        className={`${SIZE_IMG[size]} object-contain`}
        width={size === 'lg' ? 80 : size === 'md' ? 48 : 36}
        height={size === 'lg' ? 80 : size === 'md' ? 48 : 36}
        decoding="async"
        onError={() => setFailed(true)}
      />
    </span>
  )
}
