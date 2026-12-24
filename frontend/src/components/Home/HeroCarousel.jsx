import React, { useEffect, useState } from 'react'
import { FiArrowRight, FiChevronLeft, FiChevronRight, FiPause, FiPlay } from 'react-icons/fi'
import { Button } from '../ui'
import ProductImage from '../ui/ProductImage'

const INTERVAL = 6000
const prefersReducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

/** Full-width hero. Slides: { id, eyebrow, title, text, cta, to, secondary, theme, products }. */
const HeroCarousel = ({ slides }) => {
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(() => !prefersReducedMotion())
  const [hovered, setHovered] = useState(false)
  const count = slides.length
  const go = (i) => setIndex((i + count) % count)

  useEffect(() => {
    if (!playing || hovered || count < 2) return undefined
    const timer = setTimeout(() => setIndex((i) => (i + 1) % count), INTERVAL)
    return () => clearTimeout(timer)
  }, [playing, hovered, index, count])

  const slide = slides[Math.min(index, count - 1)]
  if (!slide) return null
  const control = 'flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/30'

  return (
    <section aria-roledescription="carousel" aria-label="Featured offers" className={`relative overflow-clip transition-colors duration-700 ${slide.theme}`}
      onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)} onBlur={() => setHovered(false)}>
      <div className="pointer-events-none absolute -right-32 -top-40 h-[34rem] w-[34rem] rounded-full bg-white/10" aria-hidden="true" />
      <div className="pointer-events-none absolute -bottom-52 right-1/3 h-96 w-96 rounded-full bg-white/5" aria-hidden="true" />

      <div className="container relative grid min-h-[30rem] items-center gap-6 pb-20 pt-10 md:grid-cols-2 lg:min-h-[32rem] lg:pt-12">
        <div key={slide.id} className="animate-fade-up">
          <p className="mb-4 inline-flex rounded-full bg-white/15 px-3.5 py-1.5 text-xs font-semibold text-white sm:text-sm">{slide.eyebrow}</p>
          <h1 className="text-balance text-4xl font-extrabold leading-[1.08] text-white sm:text-5xl lg:text-6xl">{slide.title}</h1>
          <p className="mt-4 max-w-md text-base text-white/85 sm:text-lg">{slide.text}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Button to={slide.to} variant="white" size="lg">{slide.cta} <FiArrowRight /></Button>
            {slide.secondary && <Button to={slide.secondary.to} variant="hero" size="lg">{slide.secondary.label}</Button>}
          </div>
        </div>

        <div key={`${slide.id}-art`} className="hidden animate-fade-up items-center justify-center gap-4 md:flex" aria-hidden="true">
          {slide.products.slice(0, 3).map((p, i) => (
            <div key={p.id} className={`overflow-hidden rounded-3xl shadow-pop ring-4 ring-white/20 ${
              ['w-60 lg:w-72', 'mt-24 w-40 lg:w-48', '-mt-24 hidden w-36 xl:block'][i]}`}>
              <div className="aspect-square"><ProductImage src={p.imageUrl} name={p.name} category={p.categoryName} /></div>
            </div>
          ))}
        </div>
      </div>

      {count > 1 && (
        <div className="absolute inset-x-0 bottom-5">
          <div className="container flex items-center gap-2">
            <button type="button" onClick={() => go(index - 1)} aria-label="Previous slide" className={control}><FiChevronLeft size={20} /></button>
            <button type="button" onClick={() => go(index + 1)} aria-label="Next slide" className={control}><FiChevronRight size={20} /></button>
            <button type="button" onClick={() => setPlaying(!playing)} aria-label={playing ? 'Pause slideshow' : 'Play slideshow'} className={control}>{playing ? <FiPause /> : <FiPlay />}</button>
            <div className="ml-3 flex gap-1">
              {slides.map((s, i) => (
                <button key={s.id} type="button" onClick={() => go(i)} aria-label={`Slide ${i + 1} of ${count}`} aria-current={i === index} className="flex h-6 items-center px-0.5">
                  <span className={`block h-1.5 rounded-full transition-all duration-300 ${i === index ? 'w-8 bg-white' : 'w-3 bg-white/40'}`} />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  )
}

export default HeroCarousel
