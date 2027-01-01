import { Link } from 'react-router-dom'
import { formatCurrency } from '../../utils/formatCurrency'
import { useDemo } from '../DemoContext'
import s from './MinimalDesign.module.css'

export function MinimalHeader() {
  const { base, count } = useDemo()
  return (
    <header className={s.nav}>
      <nav aria-label="Main">
        <Link to={`${base}/products`}>Shop</Link>
        <Link to={base}>Journal</Link>
      </nav>
      <Link aria-label="techdrill home" className={s.brand} to={base}>techdrill</Link>
      <Link className={s.bag} to={`${base}/cart`}>Bag ({count})</Link>
    </header>
  )
}

export function MinimalHome() {
  const { base, layout, products } = useDemo()
  const [lead, ...rest] = products
  return (
    <>
      <section className={s.hero}>
        <p className={s.kicker}>Collection 01 — 2026</p>
        <h1>Less, but better.</h1>
        <p className={s.lede}>Six pairs. One idea each. Nothing you don&apos;t need.</p>
        <Link className={s.link} to={`${base}/products`}>Browse the collection</Link>
      </section>

      <section className={s.feature}>
        <img alt={lead.name} height={720} src={lead.image} width={720} />
        <div>
          <p className={s.kicker}>No. 01 · {lead.category}</p>
          <h2>{lead.name}</h2>
          <p className={s.desc}>{lead.description}</p>
          <p className={s.mono}>{formatCurrency(lead.price)}</p>
          <Link className={s.link} to={`${base}/products/${lead.id}`}>View product</Link>
        </div>
      </section>

      <section aria-label="Principles" className={s.principles}>
        {[
          ['Materials', 'Full-grain leather, organic cotton and recycled foam. Listed on every product page.'],
          ['Made slowly', 'Small batches, finished by hand. We would rather sell out than cut corners.'],
          ['Kept, not thrown', 'Resoleable construction and a 30-day, no-questions return.'],
        ].map(([t, d]) => (
          <div key={t}><h3>{t}</h3><p>{d}</p></div>
        ))}
      </section>

      <section className={s.index}>
        <p className={s.kicker}>The collection</p>
        {layout === 'list' ? (
          <ul className={s.rows}>
            {rest.map((p, i) => (
              <li key={p.id}>
                <Link className={s.rowLink} to={`${base}/products/${p.id}`}>
                  <span className={s.mono}>{String(i + 2).padStart(2, '0')}</span>
                  <span>{p.name}</span>
                  <span className={s.muted}>{p.category}</span>
                  <span className={s.mono}>{formatCurrency(p.price)}</span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <div className={s.grid}>
            {products.map((p) => (
              <Link className={s.item} key={p.id} to={`${base}/products/${p.id}`}>
                <div className={s.imgBox}><img alt={p.name} height={400} loading="lazy" src={p.image} width={400} /></div>
                <div className={s.meta}>
                  <span>{p.name}</span>
                  <span className={s.mono}>{formatCurrency(p.price)}</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      <section className={s.quote}>
        <blockquote>&ldquo;The kind of shoe you stop thinking about, in the best way.&rdquo;</blockquote>
        <p className={s.kicker}>— Studio Magazine, Issue 14</p>
      </section>
    </>
  )
}

export function MinimalFooter() {
  return (
    <footer className={s.foot}>
      <span>techdrill</span>
      <span>Shipping · Returns · Care · Contact</span>
      <span>© 2026</span>
    </footer>
  )
}
