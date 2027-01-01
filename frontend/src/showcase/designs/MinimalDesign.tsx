import { formatCurrency } from '../../utils/formatCurrency'
import { Link } from 'react-router-dom'
import { useDemo } from '../DemoContext'
import s from './MinimalDesign.module.css'

export function MinimalHeader() {
  const { base, count } = useDemo()
  return (
    <>
      <header className={s.nav}>
        <Link to={`${base}/products`}>Shop</Link>
        <Link to={base}><strong>techdrill</strong></Link>
        <Link to={`${base}/cart`}>Bag ({count})</Link>
      </header>
    </>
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
        <p className={s.lede}>
          Six pairs. One idea each. Nothing you don&apos;t need.
        </p>
      </section>

      <section className={s.feature}>
        <img alt={lead.name} src={lead.image} />
        <div>
          <p className={s.kicker}>No. 01</p>
          <h2>{lead.name}</h2>
          <p className={s.desc}>{lead.description}</p>
          <p className={s.mono}>{formatCurrency(lead.price)}</p>
          <Link className={s.link} to={`${base}/products/${lead.id}`}>View product</Link>
        </div>
      </section>

      <section className={s.index}>
        <p className={s.kicker}>Index</p>
        {layout === 'list' ? (
          <ul className={s.rows}>
            {rest.map((p, i) => (
              <li key={p.id}><Link to={`${base}/products/${p.id}`} className={s.rowLink}>
                <span className={s.mono}>{String(i + 2).padStart(2, '0')}</span>
                <span>{p.name}</span>
                <span className={s.muted}>{p.category}</span>
                <span className={s.mono}>{formatCurrency(p.price)}</span>
              </Link></li>
            ))}
          </ul>
        ) : (
          <div className={s.grid}>
            {rest.map((p) => (
              <Link to={`${base}/products/${p.id}`} key={p.id} className={s.item}>
                <div className={s.imgBox}><img alt={p.name} src={p.image} /></div>
                <div className={s.meta}>
                  <span>{p.name}</span>
                  <span className={s.mono}>{formatCurrency(p.price)}</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

    </>
  )
}

export function MinimalFooter() {
  return (
    <>
      <footer className={s.foot}>
        <span>techdrill</span><span>Shipping · Returns · Contact</span>
      </footer>

    </>
  )
}
