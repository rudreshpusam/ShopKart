import React from 'react'
import { Link } from 'react-router-dom'
import { FiAlertCircle, FiCheckCircle, FiInfo, FiStar } from 'react-icons/fi'
import { formatCurrency } from '../../utils/formatters'

/** Small building blocks shared by every page. Their base styles live in index.css. */

const cx = (...parts) => parts.filter(Boolean).join(' ')

export const Spinner = ({ className = 'h-4 w-4' }) => (
  <span className={cx('inline-block animate-spin rounded-full border-2 border-current border-t-transparent', className)} aria-hidden="true" />
)

// Written out in full: Tailwind only keeps class names it can find in the source
const VARIANTS = {
  primary: 'btn-primary', accent: 'btn-accent', secondary: 'btn-secondary', soft: 'btn-soft', ghost: 'btn-ghost',
  danger: 'btn-danger', dangerSoft: 'btn-danger-soft', white: 'btn-white', hero: 'btn-hero'
}
const SIZES = { sm: 'btn-sm', lg: 'btn-lg' }

/** Renders a <Link> when `to` is given, otherwise a <button>. */
export const Button = ({ variant = 'primary', size, to, loading = false, icon, className, children, disabled, type = 'button', ...rest }) => {
  const classes = cx('btn', VARIANTS[variant], SIZES[size], className)
  const body = <>{loading ? <Spinner /> : icon}{children}</>
  if (to) return <Link to={to} className={classes} {...rest}>{body}</Link>
  return <button type={type} className={classes} disabled={disabled || loading} {...rest}>{body}</button>
}

const BADGE_TONES = {
  neutral: 'bg-ink-100 text-ink-700',
  brand: 'bg-brand-50 text-brand-700',
  accent: 'bg-accent-50 text-accent-700',
  success: 'bg-emerald-50 text-emerald-700',
  warning: 'bg-amber-50 text-amber-800',
  danger: 'bg-red-50 text-red-700',
  deal: 'bg-accent-600 text-white',
  overlay: 'bg-white/95 text-accent-700 shadow-card'
}
export const Badge = ({ tone = 'neutral', className, children }) => (
  <span className={cx('badge', BADGE_TONES[tone], className)}>{children}</span>
)

const ALERT_TONES = {
  danger: ['border-red-200 bg-red-50 text-red-800', FiAlertCircle],
  warning: ['border-amber-200 bg-amber-50 text-amber-900', FiAlertCircle],
  success: ['border-emerald-200 bg-emerald-50 text-emerald-800', FiCheckCircle],
  info: ['border-brand-200 bg-brand-50 text-brand-800', FiInfo]
}
export const Alert = ({ tone = 'danger', className, children }) => {
  const [style, Icon] = ALERT_TONES[tone]
  return (
    <div role={tone === 'danger' ? 'alert' : 'status'} className={cx('flex items-start gap-3 rounded-2xl border p-4 text-sm', style, className)}>
      <Icon size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  )
}

/** Label wrapped around its control, so clicking the label focuses it. */
export const Field = ({ label, hint, className, children }) => (
  <label className={cx('block', className)}>
    <span className="label">{label}</span>
    {children}
    {hint && <span className="mt-1.5 block text-xs text-ink-500">{hint}</span>}
  </label>
)

export const PageHeader = ({ title, subtitle, count, actions }) => (
  <div className="mb-6 flex flex-wrap items-end justify-between gap-4 sm:mb-8">
    <div className="min-w-0">
      <h1 className="text-2xl font-extrabold sm:text-3xl">
        {title}
        {count !== undefined && <span className="ml-2 align-middle text-base font-semibold text-ink-500">{count}</span>}
      </h1>
      {subtitle && <p className="mt-1.5 max-w-2xl text-sm text-ink-500 sm:text-base">{subtitle}</p>}
    </div>
    {actions && <div className="flex flex-wrap items-center gap-3">{actions}</div>}
  </div>
)

export const EmptyState = ({ icon, title, text, children }) => (
  <div className="card flex flex-col items-center px-6 py-16 text-center">
    <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-3xl bg-brand-50 text-4xl text-brand-600">{icon}</div>
    <h2 className="text-xl font-bold">{title}</h2>
    {text && <p className="mt-2 max-w-md text-ink-500">{text}</p>}
    {children && <div className="mt-6 flex flex-wrap justify-center gap-3">{children}</div>}
  </div>
)

/** Single-choice pills that scroll sideways on small screens. `options` are [{ value, label }]. */
export const FilterChips = ({ options, value, onChange, label = 'Filter' }) => (
  <div role="group" aria-label={label} className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 py-1">
    {options.map((o) => (
      <button key={o.value} type="button" aria-pressed={value === o.value} onClick={() => onChange(o.value)}
        className={cx('chip', value === o.value && 'chip-active')}>{o.label}</button>
    ))}
  </div>
)

export const RatingChip = ({ value = 0, count = 0, className }) => {
  const rating = Number(value) || 0
  if (!rating) return <span className={cx('text-xs text-ink-500', className)}>No ratings yet</span>
  return (
    <span className={cx('inline-flex items-center gap-1.5 text-xs', className)}>
      <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-1.5 py-0.5 font-bold text-emerald-700">
        {rating.toFixed(1)} <FiStar size={11} className="fill-current" aria-hidden="true" /><span className="sr-only">out of 5</span>
      </span>
      {count > 0 && <span className="text-ink-500">({count.toLocaleString('en-IN')})</span>}
    </span>
  )
}

/** Current price, with the old price and discount when there is one. */
export const Price = ({ product, size = 'md', showPercent = true }) => {
  const { price, discountedPrice, discountPercent } = product
  const discounted = discountedPrice && Number(discountedPrice) < Number(price)
  const big = size === 'lg'
  return (
    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
      <span className={cx('font-display font-extrabold text-ink-900', big ? 'text-3xl sm:text-4xl' : 'text-lg')}>
        {formatCurrency(discounted ? discountedPrice : price)}
      </span>
      {discounted && (
        <>
          <span className={cx('text-ink-500 line-through', big ? 'text-lg' : 'text-sm')}>{formatCurrency(price)}</span>
          {showPercent && discountPercent > 0 && <span className={cx('font-semibold text-accent-600', big ? 'text-base' : 'text-xs')}>{discountPercent}% off</span>}
        </>
      )}
    </div>
  )
}

export const ProductGridSkeleton = ({ count = 8 }) => (
  <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4" aria-label="Loading products" role="status">
    {[...Array(count)].map((_, i) => (
      <div key={i} className="card p-3">
        <div className="skeleton aspect-square" />
        <div className="space-y-2.5 px-1 py-4">
          <div className="skeleton h-3 w-1/3" /><div className="skeleton h-4 w-5/6" /><div className="skeleton h-5 w-1/2" />
        </div>
      </div>
    ))}
  </div>
)
