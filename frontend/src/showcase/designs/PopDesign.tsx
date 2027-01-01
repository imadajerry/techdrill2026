import { formatCurrency } from '../../utils/formatCurrency'
import { Link } from 'react-router-dom'
import { useDemo } from '../DemoContext'
import s from './PopDesign.module.css'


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
  const ticker = 'Free gift wrap  ·  New colours every Friday  ·  Super comfy soles  ·  Easy swaps  ·  '.repeat(4)
  return (
    <>
      <section className={s.hero}>
        <div className={s.heroCopy}>
          <span className={s.sticker}>New colours</span>
          <h1>Shoes that make every step a <i>smile</i>.</h1>
          <p>Bright, bouncy and super comfy — for every little adventure.</p>
          <div className={s.btnRow}>
            <Link className={s.cta} to={`${base}/products`}>Let&apos;s shop</Link>
            <Link className={s.ctaAlt} to={`${base}/cart`}>My bag</Link>
          </div>
          <p className={s.proof}>★★★★★ <b>4.9</b> · loved by 10,000+ happy feet</p>
        </div>
        <div className={s.stage}>
          <div className={s.blob} />
          <img alt={`${products[0]?.name}, a smiling blue sneaker`} className={s.heroImg} height={520} src={products[0]?.image} width={520} />
          <span className={s.offer}>up to<br /><b>25%</b><br />off</span>
        </div>
      </section>

      <div aria-hidden="true" className={s.marquee}><span>{ticker}</span></div>

      <section className={s.cats}>
        {['Running', 'Lifestyle', 'Outdoor', 'Training', 'Casual'].map((c, i) => (
          <Link className={i === 0 ? s.catOn : undefined} key={c} to={`${base}/products`}>{c}</Link>
        ))}
      </section>

      <section className={s.body}>
        <h2>Fan favourites</h2>
        <div className={layout === 'list' ? s.list : s.grid}>
          {products.map((p) => (
            <Link to={`${base}/products/${p.id}`} className={s.card} key={p.id}>
              {p.badge ? <span className={s.pill}>{p.badge}</span> : null}
              <div className={s.imgWrap}><img alt={p.name} height={400} loading="lazy" src={p.image} width={400} /></div>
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
          ['1', 'Super soft soles', 'Cushy all day, from school run to playground.', '#fff1c9'],
          ['2', 'Free gift wrap', 'Every order arrives ready to give.', '#ffe3da'],
          ['3', 'Easy swaps', 'Wrong size? Swap it free within 30 days.', '#dff2ff'],
        ].map(([n, t, d, c]) => (
          <div key={n} className={s.whyCard} style={{ background: c }}>
            <span className={s.num}>{n}</span>
            <h3>{t}</h3>
            <p>{d}</p>
          </div>
        ))}
      </section>

      <section aria-label="Reviews" className={s.says}>
        {[
          ['“My daughter refuses to take them off. Even at bedtime!”', 'Priya, mum of two'],
          ['“Washed twice, still bright. The swap was so easy.”', 'Rohan, dad of one'],
          ['“Arrived gift wrapped. Birthday hero status unlocked.”', 'Anjali, auntie'],
        ].map(([q, w]) => (
          <figure key={w}><blockquote>{q}</blockquote><figcaption>★★★★★ {w}</figcaption></figure>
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
