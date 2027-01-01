import { Link } from 'react-router-dom'
import SectionCard from '../../components/ui/SectionCard'
import card from '../../components/ui/ProductCard.module.css'
import c from '../../pages/customer/CustomerPages.module.css'
import { formatCurrency } from '../../utils/formatCurrency'
import { useDemo } from '../DemoContext'
import { sizes, useBag, useDetail, useListing } from './shared'

// Mirrors the real customer pages (ProductsPage, CartPage) by reusing their CSS.
export function OriginalListing() {
  const { base, layout } = useDemo()
  const { cat, setCat, cats, shown } = useListing()
  return (
    <div style={{ maxWidth: 1300, margin: '0 auto', padding: '32px 20px 64px' }}>
      <div className={c.page}>
        <SectionCard title="Browse the collection">
          <div className={c.filterRow}>
            {cats.map((k) => (
              <button key={k} className={`${c.filterButton} ${cat === k ? c.filterActive : ''}`} onClick={() => setCat(k)} type="button">
                {k}
              </button>
            ))}
          </div>
          <div className={layout === 'list' ? c.cartList : c.productGrid}>
            {shown.map((p) => (
              <Link key={p.id} to={`${base}/products/${p.id}`} style={{ textDecoration: 'none' }}>
                <article className={card.card} style={layout === 'list' ? { display: 'grid', gridTemplateColumns: '220px 1fr' } : undefined}>
                  <div className={card.imageWrap}><img alt={p.name} className={card.image} src={p.image} /></div>
                  <div className={card.content}>
                    <p className={card.category}>{p.category}</p>
                    <h3 className={card.name}>{p.name}</h3>
                    <p className={card.description}>{p.description}</p>
                    <div className={card.footer}>
                      <div className={card.priceGroup}>
                        <span className={card.price}>{formatCurrency(p.price)}</span>
                        {p.originalPrice ? <span className={card.originalPrice}>{formatCurrency(p.originalPrice)}</span> : null}
                      </div>
                      <span className={card.badge}>{p.stock} left</span>
                    </div>
                  </div>
                </article>
              </Link>
            ))}
          </div>
        </SectionCard>
      </div>
    </div>
  )
}

export function OriginalDetail() {
  const { base } = useDemo()
  const { product, detailImage, size, setSize, added, addToBag, related } = useDetail()
  if (!product) return null
  return (
    <div style={{ maxWidth: 1300, margin: '0 auto', padding: '32px 20px 64px' }}>
      <div className={c.page}>
        <div className={c.cartLayout}>
          <div className={c.heroSpotlight}>
            <img alt={product.name} className={c.heroImage} height={460} style={{ height: 420 }} src={product.image} width={460} />
            <img alt={`${product.name} close-up`} className={c.heroImage} height={200} style={{ height: 200 }} src={detailImage} width={460} />
          </div>
          <SectionCard title={product.name} description={product.description}>
            <p className={c.heroLabel}>{product.category} · {product.stock} left in stock</p>
            <p className={c.heroPrice}>{formatCurrency(product.price)}</p>
            <div className={c.filterRow} style={{ marginTop: 18 }}>
              {sizes.map((z) => (
                <button key={z} className={`${c.filterButton} ${z === size ? c.filterActive : ''}`} onClick={() => setSize(z)} type="button">{z}</button>
              ))}
            </div>
            <button className={c.checkoutInlineButton} style={{ border: 0, cursor: 'pointer' }} onClick={addToBag} type="button">
              {added ? 'Added — add another' : 'Add to bag'}
            </button>
            {added ? <Link className={c.secondaryAction} style={{ marginTop: 12, width: '100%' }} to={`${base}/cart`}>View bag</Link> : null}
          </SectionCard>
        </div>
        <SectionCard title="You may also like">
          <div className={c.productGrid}>
            {related.map((p) => (
              <Link key={p.id} to={`${base}/products/${p.id}`} style={{ textDecoration: 'none' }}>
                <article className={card.card}>
                  <div className={card.imageWrap}><img alt={p.name} className={card.image} src={p.image} /></div>
                  <div className={card.content}><h3 className={card.name}>{p.name}</h3><span className={card.price}>{formatCurrency(p.price)}</span></div>
                </article>
              </Link>
            ))}
          </div>
        </SectionCard>
      </div>
    </div>
  )
}

export function OriginalCart() {
  const { base } = useDemo()
  const { lines, setQty, subtotal, savings, shipping, grand, toFree } = useBag()
  return (
    <div style={{ maxWidth: 1300, margin: '0 auto', padding: '32px 20px 64px' }}>
      <div className={c.page}>
        <div className={c.cartLayout}>
          <SectionCard title="Bag items">
            {lines.length === 0 ? (
              <p className={c.emptyState}>Your bag is empty. <Link to={`${base}/products`}>Browse the collection</Link>.</p>
            ) : (
              <div className={c.cartList}>
                {lines.map((l) => (
                  <article className={c.cartItem} key={l.product.id + l.size}>
                    <img alt={l.product.name} className={c.itemImage} src={l.product.image} />
                    <div className={c.itemBody}>
                      <div className={c.itemHeader}>
                        <div>
                          <h3 className={c.itemName}>{l.product.name}</h3>
                          <p className={c.itemMeta}>{l.product.category} · Size {l.size}</p>
                        </div>
                        <div className={c.priceBlock}>{formatCurrency(l.product.price * l.qty)}</div>
                      </div>
                      <div className={c.controlRow}>
                        <div className={c.quantityControl}>
                          <button className={c.quantityButton} onClick={() => setQty(l.product.id, l.size, l.qty - 1)} type="button">-</button>
                          <span>{l.qty}</span>
                          <button className={c.quantityButton} onClick={() => setQty(l.product.id, l.size, l.qty + 1)} type="button">+</button>
                        </div>
                        <button className={c.removeButton} onClick={() => setQty(l.product.id, l.size, 0)} type="button">Remove item</button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </SectionCard>
          <div className={c.stack}>
            <SectionCard title="Order summary">
              <div className={c.summaryList}>
                <div className={c.summaryRow}><span>Subtotal</span><span>{formatCurrency(subtotal)}</span></div>
                <div className={c.summaryRow}><span>Savings</span><span>-{formatCurrency(savings)}</span></div>
                <div className={c.summaryRow}><span>Shipping</span><span>{shipping === 0 ? 'Free' : formatCurrency(shipping)}</span></div>
                <div className={`${c.summaryRow} ${c.summaryTotal}`}><span>Total</span><span>{formatCurrency(grand)}</span></div>
              </div>
              <p className={c.emptyState}>{toFree > 0 && lines.length > 0 ? `${formatCurrency(toFree)} away from free shipping.` : ''}</p>
              <button className={c.checkoutInlineButton} style={{ border: 0, opacity: 0.6 }} disabled type="button">Checkout (demo)</button>
            </SectionCard>
          </div>
        </div>
      </div>
    </div>
  )
}
