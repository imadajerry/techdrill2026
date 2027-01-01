import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { formatCurrency } from '../../utils/formatCurrency'
import { useDemo } from '../DemoContext'
import s from './pages.module.css'
import type { Product } from '../../types/product'

const sizes = ['UK 7', 'UK 8', 'UK 9', 'UK 10']

function Price({ p }: { p: Product }) {
  return (
    <span className={s.price}>
      {formatCurrency(p.price)}
      {p.originalPrice ? <span className={s.was}>{formatCurrency(p.originalPrice)}</span> : null}
    </span>
  )
}

export function ListingPage() {
  const { base, layout, products } = useDemo()
  const [cat, setCat] = useState('All')
  const cats = ['All', ...Array.from(new Set(products.map((p) => p.category)))]
  const shown = cat === 'All' ? products : products.filter((p) => p.category === cat)
  return (
    <div className={s.page}>
      <h1 className={s.h1}>Shop all</h1>
      <div className={s.chips}>
        {cats.map((c) => (
          <button key={c} className={c === cat ? s.chipOn : s.chip} onClick={() => setCat(c)} type="button">
            {c}
          </button>
        ))}
      </div>
      <div className={layout === 'list' ? s.list : s.grid}>
        {shown.map((p) => (
          <Link className={s.card} key={p.id} to={`${base}/products/${p.id}`}>
            <img alt={p.name} src={p.image} />
            <div className={s.cardBody}>
              <span className={s.cat}>{p.category}</span>
              <span className={s.name}>{p.name}</span>
              <Price p={p} />
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}

export function DetailPage() {
  const { base, add, products } = useDemo()
  const { productId } = useParams()
  const product = products.find((p) => p.id === productId)
  const [size, setSize] = useState(sizes[1])
  const [added, setAdded] = useState(false)
  if (!product) return <div className={s.page}>Product not found.</div>
  return (
    <div className={s.page}>
      <Link className={s.crumb} to={`${base}/products`}>← Back to shop</Link>
      <div className={s.detail}>
        <img alt={product.name} src={product.image} />
        <div className={s.info}>
          <span className={s.cat}>{product.category}</span>
          <h1 className={s.h1} style={{ margin: 0 }}>{product.name}</h1>
          <Price p={product} />
          <p className={s.desc}>{product.description}</p>
          <div className={s.sizes}>
            {sizes.map((z) => (
              <button key={z} className={z === size ? s.sizeOn : s.size} onClick={() => setSize(z)} type="button">{z}</button>
            ))}
          </div>
          <button
            className={s.btn}
            onClick={() => { add(product, size); setAdded(true) }}
            type="button"
          >
            {added ? 'Added — add another' : 'Add to bag'}
          </button>
          {added ? <Link className={s.crumb} to={`${base}/cart`}>View bag →</Link> : null}
        </div>
      </div>
    </div>
  )
}

export function CartPage() {
  const { base, lines, setQty, total } = useDemo()
  if (lines.length === 0) {
    return (
      <div className={s.page}>
        <h1 className={s.h1}>Your bag</h1>
        <p className={s.empty}>Your bag is empty.</p>
        <Link className={s.btn} to={`${base}/products`}>Start shopping</Link>
      </div>
    )
  }
  return (
    <div className={s.page}>
      <h1 className={s.h1}>Your bag</h1>
      <div className={s.cart}>
        <div>
          {lines.map((l) => (
            <div className={s.line} key={l.product.id + l.size}>
              <img alt={l.product.name} src={l.product.image} />
              <div>
                <div className={s.name}>{l.product.name}</div>
                <div>{l.size}</div>
              </div>
              <div className={s.qty}>
                <button onClick={() => setQty(l.product.id, l.size, l.qty - 1)} type="button">−</button>
                {l.qty}
                <button onClick={() => setQty(l.product.id, l.size, l.qty + 1)} type="button">+</button>
                <span className={s.price}>{formatCurrency(l.product.price * l.qty)}</span>
              </div>
            </div>
          ))}
        </div>
        <aside className={s.summary}>
          <div className={s.sumRow}><span>Subtotal</span><strong>{formatCurrency(total)}</strong></div>
          <div className={s.sumRow}><span>Shipping</span><span>Free</span></div>
          <button className={s.btn} type="button" disabled>Checkout (demo)</button>
        </aside>
      </div>
    </div>
  )
}
