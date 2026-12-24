import React, { useEffect, useState } from 'react'

/**
 * Product picture. Real image URLs are shown as they are. The seeded demo products point at random
 * stock photos that don't match the product, so for those (and for missing or broken images) we draw
 * an illustration that fits the product instead.
 */
const PLACEHOLDER_HOSTS = /(^|\/\/)(www\.)?(picsum\.photos|placehold\.co|via\.placeholder\.com)/i
export const isPlaceholderImage = (url) => !url || PLACEHOLDER_HOSTS.test(url)

// Each palette: soft background (from, to), main colour, dark shade, highlight
const PALETTES = [
  { bg: ['#efebff', '#d9d0ff'], main: '#6d4ff2', dark: '#35208f', light: '#b9acff' },
  { bg: ['#fff0e6', '#ffd9c2'], main: '#f2601c', dark: '#7c2c0c', light: '#ffb68c' },
  { bg: ['#e4f8f1', '#bfeadb'], main: '#0f9f78', dark: '#075240', light: '#7fdcc0' },
  { bg: ['#e6f1ff', '#c4defe'], main: '#2f74dd', dark: '#173c7a', light: '#97c1fb' },
  { bg: ['#ffeaf1', '#ffcddd'], main: '#dd3f76', dark: '#77193b', light: '#ff9dbd' },
  { bg: ['#fff6dc', '#fde6a6'], main: '#d99a0b', dark: '#6d4b03', light: '#ffd76a' }
]

const Phone = ({ p }) => (
  <>
    <rect x="58" y="24" width="68" height="140" rx="15" fill={p.dark} />
    <rect x="66" y="32" width="28" height="62" rx="13" fill={p.main} />
    <circle cx="80" cy="46" r="8.5" fill="#171523" /><circle cx="80" cy="46" r="3.5" fill={p.light} />
    <circle cx="80" cy="67" r="8.5" fill="#171523" /><circle cx="80" cy="67" r="3.5" fill={p.light} />
    <circle cx="80" cy="84" r="4" fill="#fff" opacity=".8" />
    <rect x="86" y="40" width="66" height="138" rx="15" fill="#171523" />
    <rect x="91" y="45" width="56" height="128" rx="11" fill={p.main} />
    <path d="M91 132c18-26 34 8 56-18v48a11 11 0 0 1-11 11h-34a11 11 0 0 1-11-11z" fill={p.light} opacity=".85" />
    <rect x="109" y="50" width="20" height="6" rx="3" fill="#171523" />
    <rect x="101" y="72" width="30" height="6" rx="3" fill="#fff" opacity=".9" /><rect x="101" y="84" width="20" height="5" rx="2.5" fill="#fff" opacity=".55" />
  </>
)
const Laptop = ({ p }) => (
  <>
    <rect x="38" y="48" width="124" height="86" rx="9" fill="#171523" />
    <rect x="44" y="54" width="112" height="74" rx="4" fill={p.main} />
    <path d="M44 106c30-34 52 14 112-26v44a4 4 0 0 1-4 4H48a4 4 0 0 1-4-4z" fill={p.light} opacity=".8" />
    <circle cx="132" cy="74" r="9" fill="#fff" opacity=".85" />
    <path d="M22 138h156l-6 12a7 7 0 0 1-6 4H34a7 7 0 0 1-6-4z" fill="#cac8d6" />
    <path d="M22 138h156v4H22z" fill="#f7f7fa" /><rect x="86" y="138" width="28" height="5" rx="2.5" fill="#9a97ad" />
  </>
)
const Headphones = ({ p }) => (
  <>
    <path d="M46 118V98a54 54 0 0 1 108 0v20" fill="none" stroke={p.dark} strokeWidth="13" strokeLinecap="round" />
    <path d="M62 62a54 54 0 0 1 76 0" fill="none" stroke={p.light} strokeWidth="5" strokeLinecap="round" />
    <rect x="32" y="102" width="32" height="58" rx="15" fill={p.main} /><rect x="54" y="106" width="15" height="50" rx="7.5" fill="#171523" />
    <rect x="136" y="102" width="32" height="58" rx="15" fill={p.main} /><rect x="131" y="106" width="15" height="50" rx="7.5" fill="#171523" />
    <rect x="38" y="114" width="6" height="26" rx="3" fill="#fff" opacity=".5" /><rect x="156" y="114" width="6" height="26" rx="3" fill="#fff" opacity=".5" />
  </>
)
const Shirt = ({ p }) => (
  <>
    <path d="M76 38 44 52 26 96l24 10 8-16v78h84V90l8 16 24-10-18-44-32-14c-4 12-44 12-48 0z" fill={p.main} />
    <path d="M58 90v78h12V74zM142 90v78h-12V74z" fill={p.dark} opacity=".25" />
    <path d="m76 38 24 22-14 14-16-30zM124 38l-24 22 14 14 16-30z" fill={p.light} />
    <path d="M100 60v108" stroke={p.dark} strokeWidth="2.5" opacity=".6" />
    {[82, 104, 126, 148].map((y) => <circle key={y} cx="105" cy={y} r="2.8" fill="#fff" />)}
    <rect x="114" y="88" width="19" height="21" rx="3" fill={p.dark} opacity=".35" />
  </>
)
const Shoe = ({ p }) => (
  <>
    <path d="M28 84c10 6 22 4 30-6l8-8c14 16 30 30 52 36 24 6 54 8 54 30v6H28z" fill={p.main} />
    <path d="M28 84c10 6 22 4 30-6l3-3c4 22-4 44-33 52z" fill={p.dark} />
    <path d="M118 106c24 6 54 8 54 30h-34c-2-14-10-24-20-30z" fill={p.light} />
    <path d="m74 92 12-10M86 100l12-10M98 107l11-10" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
    <path d="M70 128c18 2 34-4 46-14" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" />
    <path d="M24 140h152v5a13 13 0 0 1-13 13H37a13 13 0 0 1-13-13z" fill="#fff" /><path d="M24 150h152" stroke={p.main} strokeWidth="4" />
  </>
)
const Dress = ({ p }) => (
  <>
    <path d="M78 34 54 46 32 100l20 8 14-28-14 90h96l-14-90 14 28 20-8-22-54-24-12c-6 14-38 14-44 0z" fill={p.main} />
    <path d="M78 34c6 14 38 14 44 0l6 3c-6 22-50 22-56 0z" fill={p.light} />
    <path d="M100 56v38" stroke={p.light} strokeWidth="5" strokeLinecap="round" />
    <path d="M54 158h92l2 12H52z" fill={p.light} />
    {[[78, 112], [100, 124], [122, 112], [76, 140], [100, 148], [124, 140]].map(([x, y]) => (
      <g key={`${x}-${y}`} fill="#fff" opacity=".8"><circle cx={x} cy={y - 4} r="2.6" /><circle cx={x + 4} cy={y} r="2.6" /><circle cx={x} cy={y + 4} r="2.6" /><circle cx={x - 4} cy={y} r="2.6" /></g>
    ))}
  </>
)
const Bag = ({ p }) => (
  <>
    <path d="M70 84V66a30 30 0 0 1 60 0v18" fill="none" stroke={p.dark} strokeWidth="9" strokeLinecap="round" />
    <path d="M44 78h112l12 78a10 10 0 0 1-10 12H42a10 10 0 0 1-10-12z" fill={p.main} />
    <path d="M44 78h112l4 26c-34 22-86 22-120 0z" fill={p.dark} opacity=".45" />
    <rect x="88" y="104" width="24" height="26" rx="6" fill={p.light} /><circle cx="100" cy="117" r="4" fill={p.dark} />
    <path d="M42 156h116" stroke="#fff" strokeWidth="2.5" strokeDasharray="6 5" opacity=".6" />
  </>
)
const Table = ({ p }) => (
  <>
    <ellipse cx="100" cy="164" rx="70" ry="7" fill={p.dark} opacity=".16" />
    <path d="m48 108-10 54M152 108l10 54M72 110l-4 44M128 110l4 44" stroke="#7a4a25" strokeWidth="9" strokeLinecap="round" />
    <rect x="26" y="94" width="148" height="17" rx="8" fill="#a9683a" /><rect x="26" y="94" width="148" height="7" rx="3.5" fill="#c98a58" />
    <path d="M118 68h26l-4 26h-18z" fill={p.main} /><path d="M131 68c-2-18-18-20-18-30 14 2 20 14 18 30 0-18 10-26 20-26 0 14-14 14-20 26z" fill="#0f9f78" />
    <rect x="50" y="86" width="42" height="8" rx="2" fill={p.light} /><rect x="54" y="78" width="36" height="8" rx="2" fill={p.dark} />
  </>
)
const Cookware = ({ p }) => (
  <>
    <rect x="22" y="104" width="30" height="11" rx="5.5" fill="#171523" /><rect x="148" y="104" width="30" height="11" rx="5.5" fill="#171523" />
    <path d="M44 92h112v46a24 24 0 0 1-24 24H68a24 24 0 0 1-24-24z" fill={p.main} />
    <path d="M44 92h20v70a24 24 0 0 1-20-24z" fill="#fff" opacity=".22" />
    <path d="M48 86a52 32 0 0 1 104 0z" fill={p.light} /><rect x="38" y="84" width="124" height="11" rx="5.5" fill={p.dark} />
    <rect x="89" y="42" width="22" height="13" rx="6.5" fill="#171523" />
  </>
)
const Serum = ({ p }) => (
  <>
    <rect x="86" y="26" width="28" height="34" rx="12" fill={p.dark} /><rect x="80" y="54" width="40" height="18" rx="4" fill="#171523" />
    <path d="M72 88a14 14 0 0 1 14-14h28a14 14 0 0 1 14 14v72a14 14 0 0 1-14 14H86a14 14 0 0 1-14-14z" fill={p.main} />
    <path d="M72 88a14 14 0 0 1 14-14h2v100h-2a14 14 0 0 1-14-14z" fill="#fff" opacity=".28" />
    <rect x="80" y="102" width="40" height="46" rx="5" fill="#fff" />
    <path d="M100 108c8 10 11 14 11 19a11 11 0 0 1-22 0c0-5 3-9 11-19z" fill={p.light} />
    <circle cx="146" cy="150" r="17" fill="#ff9d2e" /><circle cx="146" cy="150" r="12" fill="#ffd08a" />
  </>
)
const Trimmer = ({ p }) => (
  <g transform="rotate(14 100 100)">
    <path d="M78 34h44l4 18H74z" fill="#cac8d6" />
    {[80, 88, 96, 104, 112, 120].map((x) => <rect key={x} x={x - 2} y="24" width="4" height="14" rx="1.5" fill="#9a97ad" />)}
    <path d="M74 52h52l-5 108a15 15 0 0 1-15 14H94a15 15 0 0 1-15-14z" fill="#171523" />
    <path d="M82 60h36l-4 92a9 9 0 0 1-9 8H95a9 9 0 0 1-9-8z" fill={p.main} />
    <rect x="91" y="76" width="18" height="30" rx="9" fill={p.light} /><rect x="94" y="80" width="12" height="13" rx="6" fill="#fff" /><circle cx="100" cy="128" r="4" fill="#fff" />
  </g>
)
const Mat = ({ p }) => (
  <>
    <path d="M58 118h112a10 10 0 0 1 0 20H58z" fill={p.main} /><path d="M58 138h112a10 10 0 0 1 0 20H60z" fill={p.dark} opacity=".7" />
    <circle cx="58" cy="122" r="36" fill={p.main} />
    <circle cx="58" cy="122" r="28" fill="none" stroke={p.light} strokeWidth="5" /><circle cx="58" cy="122" r="18" fill="none" stroke={p.light} strokeWidth="5" /><circle cx="58" cy="122" r="7" fill={p.dark} />
    <path d="M128 100c-22-4-30-20-28-34 14 2 24 12 28 34zm0 0c22-4 30-20 28-34-14 2-24 12-28 34zm0 0c-12-16-12-34 0-48 12 14 12 32 0 48z" fill={p.light} />
  </>
)
const Bat = ({ p }) => (
  <>
    <g transform="rotate(38 100 100)">
      <rect x="92" y="12" width="16" height="58" rx="7" fill={p.main} />
      {[22, 32, 42, 52].map((y) => <path key={y} d={`M92 ${y + 6}l16-6`} stroke="#fff" strokeWidth="2.5" opacity=".6" />)}
      <path d="M92 64h16l12 18v88a14 14 0 0 1-14 14H94a14 14 0 0 1-14-14V82z" fill="#e4b67c" /><path d="M100 70v112" stroke="#c08d50" strokeWidth="4" />
      <rect x="80" y="104" width="40" height="22" fill={p.dark} />
    </g>
    <circle cx="146" cy="146" r="21" fill="#c92f3a" /><path d="M132 131c12 8 16 20 14 36" fill="none" stroke="#fff" strokeWidth="3" strokeDasharray="4 3" />
  </>
)
const Book = ({ p }) => (
  <>
    <path d="M56 40h84a8 8 0 0 1 8 8v112H62a14 14 0 0 1-14-14V48a8 8 0 0 1 8-8z" fill={p.main} />
    <path d="M56 40h10v106H48V48a8 8 0 0 1 8-8z" fill={p.dark} />
    <path d="M62 142h86v18H62a9 9 0 0 1 0-18z" fill="#fff" /><path d="M64 148h84M64 154h84" stroke="#cac8d6" strokeWidth="2" />
    <rect x="80" y="60" width="54" height="8" rx="4" fill="#fff" /><rect x="80" y="74" width="36" height="6" rx="3" fill="#fff" opacity=".6" />
    <circle cx="107" cy="108" r="16" fill={p.light} /><path d="m100 108 5 6 10-12" fill="none" stroke={p.dark} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M124 40h12v28l-6-6-6 6z" fill={p.light} />
  </>
)
const Parcel = ({ p }) => (
  <>
    <path d="m100 32 66 32v76l-66 34-66-34V64z" fill={p.main} /><path d="m34 64 66 34v76l-66-34z" fill={p.dark} opacity=".55" />
    <path d="m34 64 66-32 66 32-66 34z" fill={p.light} /><path d="m66 48 67 33v24l-14 7V88L53 55z" fill="#fff" opacity=".85" />
  </>
)

// First match wins, so "MacBook" has to be tested before "book"
const KINDS = [
  [/laptop|macbook|zenbook|ideapad|notebook|chromebook/, Laptop],
  [/headphone|earbud|earphone|speaker|noise cancel|audio/, Headphones],
  [/shoe|sneaker|sandal|boot|footwear/, Shoe],
  [/kurta|dress|saree|gown|skirt|women's fashion/, Dress],
  [/handbag|backpack|\bbag\b|purse|tote/, Bag],
  [/shirt|hoodie|jacket|jeans|trouser|men's fashion/, Shirt],
  [/trimmer|shaver|razor/, Trimmer],
  [/serum|cream|lotion|skincare|perfume|shampoo|beauty/, Serum],
  [/cookware|\bpan\b|\bpot\b|kitchen|kettle/, Cookware],
  [/table|chair|sofa|desk|\bbed\b|shelf|furniture/, Table],
  [/yoga|\bmat\b|fitness/, Mat],
  [/cricket|\bbat\b|sport/, Bat],
  [/phone|galaxy|pixel|redmi|mobile|\b5g\b/, Phone],
  [/book|novel|habits|psychology/, Book],
  [/electronic/, Phone],
  [/fashion/, Shirt]
]

const hash = (s) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7)

export const ProductArt = ({ name = '', category = '', variant = 0, plain = false, className = '' }) => {
  // The product's own name decides; its category is the fallback
  const find = (text) => KINDS.find(([re]) => re.test(text.toLowerCase()))?.[1]
  const Art = find(name) || find(category) || Parcel
  const h = hash(name)
  const p = PALETTES[h % PALETTES.length]
  const gradientId = `art-${h}-${variant}`
  const transform = ['', 'rotate(-10 100 100)', 'translate(-46 -34) scale(1.4)'][variant % 3]
  return (
    <svg viewBox="0 0 200 200" role="img" aria-label={name || 'Product'} className={className} preserveAspectRatio="xMidYMid slice">
      {!plain && (
        <>
          <defs><linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1"><stop stopColor={p.bg[0]} /><stop offset="1" stopColor={p.bg[1]} /></linearGradient></defs>
          <rect width="200" height="200" fill={`url(#${gradientId})`} /><circle cx="100" cy="100" r="78" fill="#fff" opacity=".38" />
        </>
      )}
      <g transform="translate(16 16) scale(.84)"><g transform={transform}><Art p={p} /></g></g>
    </svg>
  )
}

const ProductImage = ({ src, name, category, variant = 0, className = '' }) => {
  const [failed, setFailed] = useState(false)
  useEffect(() => { setFailed(false) }, [src])
  if (failed || isPlaceholderImage(src)) {
    return <ProductArt name={name} category={category} variant={variant} className={`h-full w-full ${className}`} />
  }
  return <img src={src} alt={name || ''} loading="lazy" onError={() => setFailed(true)} className={`h-full w-full bg-white object-contain ${className}`} />
}

export default ProductImage
