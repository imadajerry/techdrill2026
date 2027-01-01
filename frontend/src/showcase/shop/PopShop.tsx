import { Link } from 'react-router-dom'
import { formatCurrency } from '../../utils/formatCurrency'
import { useDemo } from '../DemoContext'
import { sizes, useBag, useDetail, useListing } from './shared'
import s from './PopShop.module.css'

export function PopListing() {
  const { base, layout } = useDemo()
  const { cat, setCat, cats, shown } = useListing()
  return (
    <div className={s.page}>
      <div className={s.banner}>Buy 2 pairs and get a free sticker pack</div>
      <h1 className={s.h1}>All the shoes</h1>
      <div className={s.tabs}>
        {cats.map((k) => (
          <button key={k} className={k === cat ? s.tabOn : s.tab} onClick={() => setCat(k)} type="button">{k}</button>
        ))}
      </div>
      <div className={layout === 'list' ? s.list : s.grid}>
        {shown.map((p) => (
          <Link key={p.id} to={`${base}/products/${p.id}`} className={s.card}>
            {p.badge ? <span className={s.pill}>{p.badge}</span> : null}
            <div className={s.img}><img alt={p.name} height={400} loading="lazy" src={p.image} width={400} /></div>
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
  const { product, detailImage, size, setSize, added, addToBag, related } = useDetail()
  if (!product) return null
  return (
    <div className={s.page}>
      <Link className={s.back} to={`${base}/products`}>← Back to all shoes</Link>
      <div className={s.detail}>
        <div className={s.stage}>
          <span className={s.sticker}>{product.badge ?? 'new!'}</span>
          <img alt={product.name} height={600} src={product.image} width={600} />
          <img alt={`${product.name} close-up`} className={s.thumb} height={200} src={detailImage} width={200} />
        </div>
        <div className={s.info}>
          <h1 className={s.h1}>{product.name}</h1>
          <p className={s.price}>{formatCurrency(product.price)}</p>
          <div className={s.bubble}>
            <b>Why it&apos;s great</b>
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
          <button className={s.cta} onClick={addToBag} type="button">{added ? 'Added! Add another' : 'Add to bag'}</button>
          {added ? <Link className={s.back} to={`${base}/cart`}>See my bag →</Link> : null}
        </div>
      </div>
      <h2 className={s.h2}>Friends also grabbed</h2>
      <div className={s.mini}>
        {related.map((p) => (
          <Link key={p.id} to={`${base}/products/${p.id}`}>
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
        <p>Your bag is empty. <Link className={s.back} to={`${base}/products`}>Find some happy shoes →</Link></p>
      ) : (
        <div className={s.cartWrap}>
          <div>
            <div className={s.progress}>
              <span>{toFree > 0 ? `${formatCurrency(toFree)} more for free shipping and a gift!` : 'Free shipping + a gift unlocked!'}</span>
              <div><i style={{ width: `${Math.min(100, (subtotal / freeAt) * 100)}%` }} /></div>
            </div>
            {lines.map((l) => (
              <div className={s.item} key={l.product.id + l.size}>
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
