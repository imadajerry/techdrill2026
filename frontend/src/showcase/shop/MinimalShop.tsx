import { Link } from 'react-router-dom'
import { formatCurrency } from '../../utils/formatCurrency'
import { useDemo } from '../DemoContext'
import { sizes, useBag, useDetail, useListing } from './shared'
import s from './MinimalShop.module.css'

export function MinimalListing() {
  const { base, layout } = useDemo()
  const { cat, setCat, cats, shown } = useListing()
  return (
    <div className={s.page}>
      <div className={s.top}>
        <h1>Index</h1>
        <div className={s.cats}>
          {cats.map((k) => (
            <button key={k} className={k === cat ? s.catOn : s.cat} onClick={() => setCat(k)} type="button">{k}</button>
          ))}
        </div>
      </div>
      {layout === 'list' ? (
        <ul className={s.rows}>
          {shown.map((p, i) => (
            <li key={p.id}>
              <Link to={`${base}/products/${p.id}`}>
                <span className={s.mono}>{String(i + 1).padStart(2, '0')}</span>
                <span className={s.rowName}>{p.name}</span>
                <span className={s.muted}>{p.category}</span>
                <span className={s.mono}>{formatCurrency(p.price)}</span>
                <img alt="" className={s.peek} src={p.image} />
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div className={s.big}>
          {shown.map((p) => (
            <Link key={p.id} to={`${base}/products/${p.id}`} className={s.bigItem}>
              <div><img alt={p.name} height={400} loading="lazy" src={p.image} width={400} /></div>
              <p><span>{p.name}</span><span className={s.mono}>{formatCurrency(p.price)}</span></p>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}

export function MinimalDetail() {
  const { base } = useDemo()
  const { product, detailImage, size, setSize, added, addToBag, related } = useDetail()
  if (!product) return null
  return (
    <div className={s.page}>
      <Link className={s.back} to={`${base}/products`}>← Index</Link>
      <div className={s.detail}>
        <div className={s.stack}>
          <img alt={product.name} height={900} src={product.image} width={900} />
          <img alt={`${product.name} close-up`} height={900} src={detailImage} width={900} />
        </div>
        <div className={s.sticky}>
          <p className={s.kicker}>{product.category}</p>
          <h1>{product.name}</h1>
          <p className={s.mono}>{formatCurrency(product.price)}</p>
          <p className={s.desc}>{product.description}</p>
          <div className={s.sizes}>
            {sizes.map((z) => (
              <button key={z} className={z === size ? s.sizeOn : s.size} onClick={() => setSize(z)} type="button">{z}</button>
            ))}
          </div>
          <button className={s.textBtn} onClick={addToBag} type="button">{added ? 'Added — add another' : 'Add to bag'}</button>
          {added ? <Link className={s.textLink} to={`${base}/cart`}>View bag</Link> : null}
          <div className={s.related}>
            <p className={s.kicker}>Also</p>
            {related.map((p) => <Link key={p.id} to={`${base}/products/${p.id}`}>{p.name}</Link>)}
          </div>
        </div>
      </div>
    </div>
  )
}

export function MinimalCart() {
  const { base } = useDemo()
  const { lines, setQty, subtotal, shipping, grand } = useBag()
  return (
    <div className={s.narrow}>
      <h1>Bag</h1>
      {lines.length === 0 ? (
        <p className={s.muted}>Nothing here yet. <Link className={s.textLink} to={`${base}/products`}>Browse the index</Link></p>
      ) : (
        <>
          {lines.map((l) => (
            <div className={s.line} key={l.product.id + l.size}>
              <img alt="" src={l.product.image} />
              <div><div>{l.product.name}</div><div className={s.muted}>{l.size}</div></div>
              <div className={s.qty}>
                <button onClick={() => setQty(l.product.id, l.size, l.qty - 1)} type="button">−</button>{l.qty}
                <button onClick={() => setQty(l.product.id, l.size, l.qty + 1)} type="button">+</button>
              </div>
              <span className={s.mono}>{formatCurrency(l.product.price * l.qty)}</span>
            </div>
          ))}
          <div className={s.sum}><span>Subtotal</span><span className={s.mono}>{formatCurrency(subtotal)}</span></div>
          <div className={s.sum}><span>Shipping</span><span className={s.mono}>{shipping === 0 ? 'Free' : formatCurrency(shipping)}</span></div>
          <div className={s.sum}><strong>Total</strong><strong className={s.mono}>{formatCurrency(grand)}</strong></div>
          <button className={s.textBtn} disabled type="button">Checkout (demo)</button>
        </>
      )}
    </div>
  )
}
