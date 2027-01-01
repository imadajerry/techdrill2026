import { Link } from 'react-router-dom'
import { formatCurrency } from '../../utils/formatCurrency'
import { useDemo } from '../DemoContext'
import { useReveal } from './useReveal'
import s from './StreetDesign.module.css'

export function StreetHeader() {
  const { base, count } = useDemo()
  const ticker = 'FREE SHIPPING OVER ₹5,000 ✦ DROP 04 LIVE NOW ✦ NO RESTOCKS ✦ SIZES GO FIRST ✦ '.repeat(4)
  return (
    <>
      <div aria-hidden="true" className={s.ticker}><span>{ticker}</span></div>
      <header className={s.nav}>
        <Link aria-label="TechDrill home" className={s.logo} to={base}>TD<em>/26</em></Link>
        <nav aria-label="Main">
          <Link to={`${base}/products`}>DROPS</Link>
          <Link to={base}>HOME</Link>
          <Link className={s.bagLink} to={`${base}/cart`}>BAG [{count}]</Link>
        </nav>
      </header>
    </>
  )
}

const calendar = [
  ['DROP 01', 'MAR 08', 'SOLD OUT'],
  ['DROP 02', 'MAY 17', 'SOLD OUT'],
  ['DROP 03', 'AUG 02', 'SOLD OUT'],
  ['DROP 04', 'NOW', 'LIVE'],
]

const photo = (n: string) => `${import.meta.env.BASE_URL}showcase/street/photos/${n}.jpg`

export function StreetHome() {
  const { base, layout, products } = useDemo()
  const ref = useReveal<HTMLDivElement>()
  return (
    <div className={s.page} ref={ref}>
      <section className={s.hero}>
        <img alt="Two pairs of white sneakers on cracked asphalt" className={s.heroImg} fetchPriority="high" height={750} src={photo('street-hero')} width={1000} />
        <div className={s.heroShade} />
        <h1 className={s.mega}>
          <span>NOT FOR</span>
          <span>EVERY <em>FOOT.</em></span>
        </h1>
        <div className={s.heroBar}>
          <div className={s.countdown}>
            <small>DROP 04 CLOSES IN</small>
            <b aria-label="2 hours 14 minutes 36 seconds">02 : 14 : 36</b>
          </div>
          <p>Six pairs. Cut once, never restocked.</p>
          <Link className={s.cta} to={`${base}/products`}>COP THE DROP →</Link>
        </div>
      </section>

      <section aria-label="Drop calendar" className={s.calendar}>
        {calendar.map(([d, date, st]) => (
          <div className={st === 'LIVE' ? s.calLive : s.cal} key={d}>
            <small>{date}</small>
            <b>{d}</b>
            <span>{st}</span>
          </div>
        ))}
      </section>

      <section className={s.spread}>
        <figure className={s.spreadPhoto} data-reveal>
          <img alt="Pair of white sneakers on rough concrete, seen from above" height={1333} loading="lazy" src={photo('street-concrete')} width={1000} />
        </figure>
        <div className={s.spreadText} data-reveal>
          <span className={s.num}>01</span>
          <h2>Made for the<br />walk there.</h2>
          <p>Every pair starts on pavement, not in a studio. We test on cracked concrete, wet crosswalks and the long way home — then we cut the run to six sizes a colourway and stop.</p>
          <Link className={s.textLink} to={`${base}/products`}>SEE WHAT SURVIVED →</Link>
        </div>
      </section>

      <section className={s.body}>
        <div className={s.head} data-reveal>
          <h2>LATEST DROPS</h2>
          <p>Six pairs. Once they&apos;re gone, they&apos;re gone.</p>
        </div>
        <div className={layout === 'list' ? s.rows : s.rail}>
          {products.map((p, i) => (
            <Link className={s.card} data-reveal key={p.id} style={{ '--d': `${i * 70}ms` } as React.CSSProperties} to={`${base}/products/${p.id}`}>
              <div className={s.imgWrap}>
                {p.badge ? <span className={s.tag}>{p.badge.toUpperCase()}</span> : null}
                <img alt={p.name} height={400} loading="lazy" src={p.image} width={400} />
              </div>
              <div className={s.info}>
                <span className={s.idx}>{String(i + 1).padStart(2, '0')}</span>
                <h3>{p.name.toUpperCase()}</h3>
                <p>{formatCurrency(p.price)}{p.originalPrice ? <s>{formatCurrency(p.originalPrice)}</s> : null}</p>
                <span className={s.buy}>VIEW DROP</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className={s.quote} data-reveal>
        <img alt="" height={667} loading="lazy" src={photo('street-mono')} width={1000} />
        <blockquote>
          <p>“If everyone has them, we already missed.”</p>
          <cite>— THE TECHDRILL RULE</cite>
        </blockquote>
      </section>

      <section className={s.notify} data-reveal>
        <h2>SIZES GO FIRST.</h2>
        <p>Get the drop link 10 minutes before everyone else.</p>
        <div className={s.notifyForm}>
          <input aria-label="Phone or email" placeholder="PHONE OR EMAIL" readOnly />
          <button type="button">NOTIFY ME</button>
        </div>
      </section>
    </div>
  )
}

export function StreetFooter() {
  return (
    <footer className={s.foot}>
      <div aria-hidden="true" className={s.wordmark}>TECHDRILL</div>
      <div className={s.footRow}>
        <span>© 2026 TECHDRILL. NO RESTOCKS.</span>
        <span>SIZING · SHIPPING · RETURNS · CONTACT</span>
      </div>
    </footer>
  )
}
