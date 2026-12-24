import React from 'react'
import { FiCheckCircle } from 'react-icons/fi'
import ProductImage from '../ui/ProductImage'

const POINTS = ['Free delivery on orders above ₹500', 'Easy returns within 7 days', 'Track every order, step by step']
const TILES = ['Rockerz Headphones', "Men's Running Shoes", 'Coffee Table', "Women's Handbag"]

/** Two-panel card used by login, register and the password pages. */
const AuthLayout = ({ title, subtitle, heading = <>Everything you need,<br />in one cart.</>, points = POINTS, dark = false, children }) => (
  <div className="container flex items-center justify-center py-8 sm:py-14">
    <div className="card grid w-full max-w-5xl grid-cols-1 overflow-hidden lg:grid-cols-2">
      <aside className={`relative hidden flex-col justify-between gap-10 overflow-clip p-10 lg:flex ${dark ? 'bg-ink-900' : 'bg-brand-700'}`}>
        <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-white/10" aria-hidden="true" />
        <div className="relative">
          <p className="font-display text-3xl font-extrabold leading-tight text-white">{heading}</p>
          <ul className="mt-6 space-y-3 text-sm text-brand-100">
            {points.map((p) => <li key={p} className="flex items-center gap-3"><FiCheckCircle className="shrink-0 text-accent-300" /> {p}</li>)}
          </ul>
        </div>
        <div className="relative grid grid-cols-2 gap-4" aria-hidden="true">
          {TILES.map((name, i) => <div key={name} className={`aspect-square overflow-hidden rounded-2xl ${i % 2 ? 'translate-y-5' : ''}`}><ProductImage name={name} /></div>)}
        </div>
      </aside>
      <div className="flex flex-col justify-center p-6 sm:p-10">
        <h1 className="text-2xl font-extrabold sm:text-3xl">{title}</h1>
        {subtitle && <p className="mt-2 text-ink-500">{subtitle}</p>}
        <div className="mt-7">{children}</div>
      </div>
    </div>
  </div>
)

/** Text input with a leading icon, and a show/hide button for passwords. */
export const IconInput = ({ icon, reveal, onReveal, ...props }) => (
  <span className="relative block">
    {icon && <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400" aria-hidden="true">{icon}</span>}
    <input className={`input ${icon ? 'pl-11' : ''} ${reveal ? 'pr-12' : ''}`} {...props} />
    {reveal && <button type="button" onClick={onReveal} className="icon-btn absolute right-1 top-1/2 h-9 w-9 -translate-y-1/2" aria-label={props.type === 'password' ? 'Show password' : 'Hide password'}>{reveal}</button>}
  </span>
)

export default AuthLayout
