import { formatCurrency } from '../../utils/formatCurrency'
import { Link } from 'react-router-dom'
import { useDemo } from '../DemoContext'
import s from './PopDesign.module.css'

const tints = ['#ffd6e8', '#d6f0ff', '#fff0b8', '#d9f7d0', '#e6d9ff', '#ffe0c7']

export function PopHeader() {
  const { base, count } = useDemo()
  return (
    <>
      <header className={s.nav}>
        <Link to={base} className={s.logo}>tech<b>drill</b> ✦</Link>
        <nav>
          <Link to={`${base}/products`} className={s.navOn}>Shop</Link>
          <Link to={`${base}/cart`} className={s.bag}>Bag {count}</Link>
        </nav>
      </header>
    </>
  )
}

export function PopHome() {
  const { base, layout, products } = useDemo()
  const ticker = '★ FREE GIFT WRAP ★ NEW DROPS EVERY FRIDAY ★ SUPER COMFY SOLES ★ EASY RETURNS '.repeat(3)
  return (
    <>
      <section className={s.hero}>
        <span className={`${s.float} ${s.f1}`}>★</span>
        <span className={`${s.float} ${s.f2}`}>●</span>
        <span className={`${s.float} ${s.f3}`}>✦</span>
        <div className={s.heroCopy}>
          <span className={s.sticker}>new!</span>
          <h1>Kicks that make you <i>smile</i>.</h1>
          <p>Bright, bouncy and super comfy — for every little adventure.</p>
          <div className={s.btnRow}>
            <Link className={s.cta} to={`${base}/products`}>Let&apos;s shop</Link>
            <Link className={s.ctaAlt} to={`${base}/cart`}>My bag</Link>
          </div>
          <p className={s.proof}>★★★★★ <b>4.9</b> — loved by 10,000+ happy feet</p>
        </div>
        <div className={s.stage}>
          <div className={s.blob} />
          <img alt="" className={s.heroImg} src={products[0]?.image} />
          <span className={s.offer}>up to<br /><b>25%</b><br />off</span>
        </div>
      </section>

      <div className={s.marquee}><span>{ticker}</span></div>

      <section className={s.cats}>
        {['Running', 'Lifestyle', 'Outdoor', 'Training', 'Casual'].map((c, i) => (
          <Link key={c} to={`${base}/products`} style={{ background: tints[i] }}>{c}</Link>
        ))}
      </section>

      <section className={s.body}>
        <h2>Fan favourites</h2>
        <div className={layout === 'list' ? s.list : s.grid}>
          {products.map((p, i) => (
            <Link to={`${base}/products/${p.id}`} className={s.card} key={p.id} style={{ background: tints[i % tints.length], transform: `rotate(${i % 2 ? 1 : -1}deg)` }}>
              {p.badge ? <span className={s.pill}>{p.badge}</span> : null}
              <div className={s.imgWrap}><img alt={p.name} src={p.image} /></div>
              <h3>{p.name}</h3>
              <div className={s.row}>
                <span className={s.price}>{formatCurrency(p.price)}</span>
                <span className={s.add}>+</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className={s.why}>
        {[
          ['1', 'Super soft soles', 'Cushy all day, from school run to playground.', '#ffe066'],
          ['2', 'Free gift wrap', 'Every order arrives ready to give.', '#ffd6e8'],
          ['3', 'Easy swaps', 'Wrong size? Swap it free within 30 days.', '#d6f0ff'],
        ].map(([n, t, d, c]) => (
          <div key={n} className={s.whyCard} style={{ background: c }}>
            <span className={s.num}>{n}</span>
            <h3>{t}</h3>
            <p>{d}</p>
          </div>
        ))}
      </section>

      <section className={s.club}>
        <div>
          <h2>Join the fun club</h2>
          <p>Get first dibs on new drops and birthday surprises.</p>
        </div>
        <div className={s.clubForm}>
          <input aria-label="Email" placeholder="your@email.com" readOnly />
          <button type="button">Sign me up!</button>
        </div>
      </section>
    </>
  )
}

export function PopFooter() {
  return (
    <footer className={s.foot}>
      <div className={s.footGrid}>
        <div>
          <span className={s.footLogo}>tech<b>drill</b> ✦</span>
          <p>Bright kicks for bright days.</p>
        </div>
        <div><b>Shop</b><span>New in</span><span>Gifts</span><span>Sale</span></div>
        <div><b>Help</b><span>Sizing</span><span>Returns</span><span>Contact</span></div>
      </div>
      <p className={s.footNote}>Made with ♥ · Free gift wrap on every order</p>
    </footer>
  )
}
