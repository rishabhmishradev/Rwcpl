import Breadcrumb from '../common/Breadcrumb'

/**
 * PageHero — reusable interior page hero banner
 * Props:
 *  - title: string
 *  - subtitle: string (optional)
 *  - label: string (optional, gold eyebrow text)
 *  - breadcrumbs: array of {label, path} (optional, auto-generated if omitted)
 *  - bgDark: bool (default true — navy bg)
 *  - bgImage: string (optional background photograph URL)
 *  - bgAlt: string (optional alt text for background image)
 */
export default function PageHero({
  title,
  subtitle,
  label,
  breadcrumbs,
  bgDark = true,
  bgImage,
  bgAlt = '',
}) {
  return (
    <section
      className={`pt-28 pb-16 lg:pt-44 lg:pb-24 relative overflow-hidden ${
        bgDark ? 'bg-navy' : 'bg-steel/10'
      }`}
    >
      {/* Optional photographic background */}
      {bgImage && (
        <div className="absolute inset-0">
          <img
            src={bgImage}
            alt={bgAlt}
            className="w-full h-full object-cover object-center"
            loading="eager"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-navy via-navy/85 to-navy/65" />
          <div className="absolute inset-0 bg-gradient-to-t from-navy via-navy/40 to-navy/60" />
        </div>
      )}

      {/* Subtle dot texture when no background image */}
      {bgDark && !bgImage && (
        <div
          className="absolute inset-0 opacity-[0.03] pointer-events-none"
          style={{
            backgroundImage: `radial-gradient(circle at 1px 1px, rgb(var(--color-white-rgb) / 0.3) 1px, transparent 0)`,
            backgroundSize: '24px 24px',
          }}
        />
      )}

      {/* Gold accent line */}
      <div className="absolute bottom-0 left-0 w-full h-[2px] bg-gradient-to-r from-gold via-gold/50 to-transparent z-10" />

      <div className="container-site relative z-10">
        {/* Breadcrumb */}
        <div className="mb-6">
          <Breadcrumb
            customCrumbs={breadcrumbs}
            className={bgDark ? '!text-white/60 [&_a]:hover:!text-white [&_svg]:!text-white/50' : ''}
          />
        </div>

        {/* Label */}
        {label && (
          <p className={`section-label ${bgDark ? '!text-gold' : ''} mb-3`}>{label}</p>
        )}

        {/* Unified Site Hero Headline */}
        <h1
          className={`font-display font-bold leading-[1.12] tracking-tight max-w-4xl ${
            bgDark ? 'text-white' : 'text-navy'
          }`}
          style={{ fontSize: 'clamp(2.25rem, 4.6vw, 4rem)' }}
        >
          <span className="block">Building Roads, Bridges</span>
          <span className="block text-gold">&amp; Civil Infrastructure.</span>
        </h1>

        {/* Divider */}
        <div className="divider-gold mt-5" />

        {/* Page Context Title & Subtitle */}
        {(title || subtitle) && (
          <div className="mt-5 max-w-2xl space-y-1.5">
            {title && (
              <p
                className={`font-display text-lg lg:text-xl font-semibold ${
                  bgDark ? 'text-white/95' : 'text-navy'
                }`}
              >
                {title}
              </p>
            )}
            {subtitle && (
              <p
                className={`text-sm sm:text-base leading-relaxed ${
                  bgDark ? 'text-white/75' : 'text-steel'
                }`}
              >
                {subtitle}
              </p>
            )}
          </div>
        )}
      </div>
    </section>
  )
}
