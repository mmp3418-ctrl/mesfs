interface SectionHeadingProps {
  title: string
  subtitle?: string
  align?: 'start' | 'center'
  tone?: 'light' | 'dark'
}

export function SectionHeading({
  title,
  subtitle,
  align = 'start',
  tone = 'light',
}: SectionHeadingProps) {
  const titleColor = tone === 'dark' ? 'text-white' : 'text-ink'
  const subColor = tone === 'dark' ? 'text-silver' : 'text-ink-soft'

  return (
    <div className={align === 'center' ? 'text-center' : 'text-start'}>
      <h2 className={`text-2xl font-extrabold tracking-tight md:text-3xl ${titleColor}`}>
        {title}
      </h2>
      {subtitle ? (
        <p className={`mt-2 max-w-2xl text-base leading-relaxed md:text-lg ${subColor}`}>
          {subtitle}
        </p>
      ) : null}
      <div
        className={`mt-4 h-1 w-16 rounded-full bg-gradient-to-r from-brand via-brand-gold to-precision ${
          align === 'center' ? 'mx-auto' : ''
        }`}
      />
    </div>
  )
}
