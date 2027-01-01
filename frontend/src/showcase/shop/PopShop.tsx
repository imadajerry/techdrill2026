import { Link } from 'react-router-dom'
import { formatCurrency } from '../../utils/formatCurrency'
import { useDemo } from '../DemoContext'
import { sizes, useBag, useDetail, useListing } from './shared'
import s from './PopShop.module.css'

const tints = ['#ffd6e8', '#d6f0ff', '#fff0b8', '#d9f7d0', '#e6d9ff', '#ffe0c7']

export function PopListing() {
  const { base, layout } = useDemo()
  const { cat, setCat, cats, shown } = useListing()
  return (
    <div className={s.page}>
      <div className={s.banner}>Buy 2 pairs, get a free sticker pack!</div>
      <h1 className={s.h1}>All the fun stuff</h1>
      <div className={s.tabs}>
        {cats.map((k, i) => (
          <button key={k} className={k === cat ? s.tabOn : s.tab} style={{ background: k === cat ? '#2b1b4a' : tints[i % 6] }} onClick={() => setCat(k)} type="button">{k}</button>
        ))}
      </div>
      <div className={layout === 'list' ? s.list : s.grid}>
        {shown.map((p, i) => (
          <Link key={p.id} to={`${base}/products/${p.id}`} className={s.card} style={{ background: tints[i % 6], transform: `rotate(${i % 2 ? 1 : -1}deg)` }}>
            {p.badge ? <span className={s.pill}>{p.badge}</span> : null}
            <div className={s.img}><img alt={p.name} src={p.image} /></div>
            <h3>{p.name}</h3>
            <p>{p.description}</p>
            <div className={s.row}><b>{formatCurrency(p.price)}</b><span className={s.add}>+</span></div>
          </Link>
        ))}
      </div>
    </div>
  )
}

export function PopDetail() {
  const { base } = useDemo()
  const { product, size, setSize, added, addToBag, related } = useDetail()
  if (!product) return null
  return (
    <div className={s.page}>
      <Link className={s.back} to={`${base}/products`}>← Back to the fun</Link>
      <div className={s.detail}>
        <div className={s.stage}>
          <span className={s.sticker}>{product.badge ?? 'new!'}</span>
          <img alt={product.name} src={product.image} />
        </div>
        <div className={s.info}>
          <h1 className={s.h1}>{product.name}</h1>
          <p className={s.price}>{formatCurrency(product.price)}</p>
          <div className={s.bubble}>
            <b>Why you&apos;ll love it</b>
            <ul>
              <li>{product.description}</li>
              <li>Only {product.stock} left — grab yours!</li>
              <li>Free gift wrap on every order</li>
            </ul>
          </div>
          <div className={s.sizes}>
            {sizes.map((z) => (
              <button key={z} className={z === size ? s.sizeOn : s.size} onClick={() => setSize(z)} type="button">{z}</button>
            ))}
          </div>
          <button className={s.cta} onClick={addToBag} type="button">{added ? 'Yay! Add another' : 'Add to bag'}</button>
          {added ? <Link className={s.back} to={`${base}/cart`}>See my bag →</Link> : null}
        </div>
      </div>
      <h2 className={s.h2}>Friends also grabbed</h2>
      <div className={s.mini}>
        {related.map((p, i) => (
          <Link key={p.id} to={`${base}/products/${p.id}`} style={{ background: tints[(i + 2) % 6] }}>
            <img alt={p.name} src={p.image} /><b>{p.name}</b>
          </Link>
        ))}
      </div>
    </div>
  )
}

export function PopCart() {
  const { base } = useDemo()
  const { lines, setQty, subtotal, shipping, grand, toFree, freeAt } = useBag()
  return (
    <div className={s.page}>
      <h1 className={s.h1}>My bag</h1>
      {lines.length === 0 ? (
        <p>Nothing yet! <Link className={s.back} to={`${base}/products`}>Go find something fun →</Link></p>
      ) : (
        <div className={s.cartWrap}>
          <div>
            <div className={s.progress}>
              <span>{toFree > 0 ? `${formatCurrency(toFree)} more for free shipping and a gift!` : 'Free shipping + a gift unlocked!'}</span>
              <div><i style={{ width: `${Math.min(100, (subtotal / freeAt) * 100)}%` }} /></div>
            </div>
            {lines.map((l, i) => (
              <div className={s.item} key={l.product.id + l.size} style={{ background: tints[i % 6] }}>
                <img alt="" src={l.product.image} />
                <div><b>{l.product.name}</b><br />{l.size}</div>
                <div className={s.qty}>
                  <button onClick={() => setQty(l.product.id, l.size, l.qty - 1)} type="button">−</button>{l.qty}
                  <button onClick={() => setQty(l.product.id, l.size, l.qty + 1)} type="button">+</button>
                </div>
                <b>{formatCurrency(l.product.price * l.qty)}</b>
              </div>
            ))}
          </div>
          <aside className={s.ticket}>
            <div className={s.tr}><span>Subtotal</span><span>{formatCurrency(subtotal)}</span></div>
            <div className={s.tr}><span>Shipping</span><span>{shipping === 0 ? 'Free!' : formatCurrency(shipping)}</span></div>
            <div className={s.totalT}><span>Total</span><span>{formatCurrency(grand)}</span></div>
            <button className={s.cta} disabled type="button">Checkout (demo)</button>
          </aside>
        </div>
      )}
    </div>
  )
}
