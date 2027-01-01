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
  return (
    <>


      <section className={s.hero}>
        <div className={s.blob} />
        <div className={s.heroCopy}>
          <span className={s.sticker}>new!</span>
          <h1>Kicks that make you <i>smile</i>.</h1>
          <p>Bright, bouncy and super comfy — for every little adventure.</p>
          <Link className={s.cta} to={`${base}/products`}>Let&apos;s shop</Link>
        </div>
        <img alt="" className={s.heroImg} src={products[0]?.image} />
      </section>

      <section className={s.cats}>
        {['Running', 'Lifestyle', 'Outdoor', 'Training', 'Casual'].map((c, i) => (
          <span key={c} style={{ background: tints[i] }}>{c}</span>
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

    </>
  )
}

export function PopFooter() {
  return (
    <>
      <footer className={s.foot}>Made with ♥ · Free gift wrap on every order</footer>

    </>
  )
}
