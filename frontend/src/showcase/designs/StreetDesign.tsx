import { formatCurrency } from '../../utils/formatCurrency'
import { Link } from 'react-router-dom'
import { useDemo } from '../DemoContext'
import s from './StreetDesign.module.css'

export function StreetHeader() {
  const { base, count } = useDemo()
  const ticker = 'FREE SHIPPING OVER ₹5,000 ✦ DROP 04 LIVE ✦ LIMITED PAIRS ✦ '.repeat(4)
  return (
    <>
      <div className={s.ticker}><span>{ticker}</span></div>
      <header className={s.nav}>
        <Link to={base} className={s.logo}>TD/<em>26</em></Link>
        <nav><Link to={`${base}/products`}>DROPS</Link><Link to={base}>HOME</Link><Link to={`${base}/cart`}>BAG [{count}]</Link></nav>
      </header>
    </>
  )
}

export function StreetHome() {
  const { base, layout, products } = useDemo()
  return (
    <>


      <section className={s.hero}>
        <h1 className={s.mega}>NOT<br />FOR<br />EVERY<br />FOOT.</h1>
        <div className={s.heroSide}>
          <div className={s.countdown}>
            <small>DROP 04 CLOSES IN</small>
            <b>02 : 14 : 36</b>
          </div>
          <img alt="" src={products[2]?.image} />
          <Link className={s.cta} to={`${base}/products`}>COP THE DROP →</Link>
        </div>
      </section>

      <section className={s.body}>
        <div className={s.head}>
          <h2>LATEST DROPS</h2>
          <div className={s.chips}>
            {['ALL', 'RUNNING', 'LIFESTYLE', 'OUTDOOR'].map((c, i) => (
              <span key={c} className={i === 0 ? s.chipOn : s.chip}>{c}</span>
            ))}
          </div>
        </div>
        <div className={layout === 'list' ? s.list : s.grid}>
          {products.map((p, i) => (
            <Link to={`${base}/products/${p.id}`} className={s.card} key={p.id}>
              <div className={s.imgWrap}>
                <span className={s.idx}>{String(i + 1).padStart(2, '0')}</span>
                {p.badge ? <span className={s.tag}>{p.badge.toUpperCase()}</span> : null}
                <img alt={p.name} src={p.image} />
              </div>
              <div className={s.info}>
                <h3>{p.name.toUpperCase()}</h3>
                <p>{formatCurrency(p.price)}</p>
                <div className={s.sizes}>
                  {['7', '8', '9', '10'].map((z) => <span key={z}>{z}</span>)}
                </div>
                <span className={s.buy}>VIEW DROP</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

    </>
  )
}

export function StreetFooter() {
  return (
    <>
      <footer className={s.foot}>TECHDRILL © 2026 — NO RESTOCKS.</footer>

    </>
  )
}
