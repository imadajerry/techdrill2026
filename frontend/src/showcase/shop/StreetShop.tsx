import { Link } from 'react-router-dom'
import { formatCurrency } from '../../utils/formatCurrency'
import { useDemo } from '../DemoContext'
import { sizes, useBag, useDetail, useListing } from './shared'
import s from './StreetShop.module.css'

export function StreetListing() {
  const { base, layout } = useDemo()
  const { cat, setCat, cats, shown, products } = useListing()
  return (
    <div className={s.listing}>
      <aside className={s.side}>
        <h3>FILTER</h3>
        {cats.map((k) => (
          <button key={k} className={k === cat ? s.filterOn : s.filter} onClick={() => setCat(k)} type="button">
            <span>{k.toUpperCase()}</span>
            <span>{k === 'All' ? products.length : products.filter((p) => p.category === k).length}</span>
          </button>
        ))}
        <div className={s.promo}>DROP 04<br />ENDS SOON</div>
      </aside>
      <div>
        <div className={s.toolbar}><h1>ALL DROPS ({shown.length})</h1><span>SORT: NEWEST ▾</span></div>
        <div className={layout === 'list' ? s.rows : s.grid}>
          {shown.map((p, i) => (
            <Link className={s.tile} key={p.id} to={`${base}/products/${p.id}`}>
              <img alt={p.name} height={400} loading="lazy" src={p.image} width={400} />
              <div>
                <span className={s.n}>{String(i + 1).padStart(2, '0')}</span>
                <b>{p.name.toUpperCase()}</b>
                <span className={s.pr}>{formatCurrency(p.price)}</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}

export function StreetDetail() {
  const { base } = useDemo()
  const { product, detailImage, size, setSize, added, addToBag } = useDetail()
  if (!product) return null
  const pct = Math.min(100, product.stock * 6)
  return (
    <>
    <div className={s.detail}>
      <div className={s.images}>
        <img alt={product.name} height={900} src={product.image} width={900} />
        <img alt={`${product.name} close-up`} height={900} src={detailImage} width={900} />
      </div>
      <aside className={s.panel}>
        <Link className={s.back} to={`${base}/products`}>← ALL DROPS</Link>
        <h1>{product.name.toUpperCase()}</h1>
        <p className={s.big}>{formatCurrency(product.price)}</p>
        <div className={s.stock}><small>ONLY {product.stock} LEFT</small><div><i style={{ width: `${pct}%` }} /></div></div>
        <div className={s.sizeGrid}>
          {sizes.map((z) => (
            <button key={z} className={z === size ? s.sizeOn : s.size} onClick={() => setSize(z)} type="button">{z.replace('UK ', '')}</button>
          ))}
        </div>
        <button className={s.buy} onClick={addToBag} type="button">{added ? 'ADDED ✓ — ADD ANOTHER' : 'ADD TO BAG'}</button>
        {added ? <Link className={s.link} to={`${base}/cart`}>GO TO BAG →</Link> : null}
        <table className={s.spec}>
          <tbody>
            <tr><td>CATEGORY</td><td>{product.category.toUpperCase()}</td></tr>
            <tr><td>FIT</td><td>{(product.targetGroup ?? 'Unisex').toUpperCase()}</td></tr>
            <tr><td>NOTE</td><td>{product.description.toUpperCase()}</td></tr>
          </tbody>
        </table>
      </aside>
    </div>
    <section className={s.campaign}>
      <img alt="" height={680} loading="lazy" src={`${import.meta.env.BASE_URL}showcase/street/photos/street-crop-left.jpg`} width={1120} />
      <p>WORN IN.<br />NOT WORN OUT.</p>
    </section>
    </>
  )
}

export function StreetCart() {
  const { base } = useDemo()
  const { lines, setQty, subtotal, shipping, grand, toFree, freeAt } = useBag()
  return (
    <div className={s.cart}>
      <h1>BAG //</h1>
      {lines.length === 0 ? (
        <p>NOTHING HERE. <Link className={s.link} to={`${base}/products`}>GO COP SOMETHING →</Link></p>
      ) : (
        <>
          <div className={s.unlock}>
            <small>{toFree > 0 ? `${formatCurrency(toFree)} TO UNLOCK FREE SHIPPING` : 'FREE SHIPPING UNLOCKED'}</small>
            <div><i style={{ width: `${Math.min(100, (subtotal / freeAt) * 100)}%` }} /></div>
          </div>
          {lines.map((l) => (
            <div className={s.line} key={l.product.id + l.size}>
              <span>{l.product.name.toUpperCase()} / {l.size}</span>
              <span className={s.qty}>
                <button onClick={() => setQty(l.product.id, l.size, l.qty - 1)} type="button">−</button>
                {l.qty}
                <button onClick={() => setQty(l.product.id, l.size, l.qty + 1)} type="button">+</button>
              </span>
              <b>{formatCurrency(l.product.price * l.qty)}</b>
            </div>
          ))}
          <div className={s.line}><span>SHIPPING</span><span /><b>{shipping === 0 ? 'FREE' : formatCurrency(shipping)}</b></div>
          <div className={s.totalRow}><span>TOTAL</span><span>{formatCurrency(grand)}</span></div>
          <button className={s.buy} disabled type="button">CHECKOUT (DEMO)</button>
        </>
      )}
    </div>
  )
}
