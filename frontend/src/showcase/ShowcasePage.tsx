import { useState } from 'react'
import { Link } from 'react-router-dom'
import { catalogProducts } from '../mocks/products'
import type { Product } from '../types/product'
import { formatCurrency } from '../utils/formatCurrency'
import styles from './Showcase.module.css'
import { themes, themeStyle } from './themes'
import type { ThemeId } from './themes'
import {
  cardOptions,
  gridOptions,
  heroOptions,
  type CardId,
  type GridId,
  type HeroId,
} from './variants'

function Segmented<T extends string>(props: {
  label: string
  value: T
  options: { id: T; label: string }[]
  onChange: (id: T) => void
}) {
  return (
    <div className={styles.group}>
      <span className={styles.groupLabel}>{props.label}</span>
      <div className={styles.segmented} role="group" aria-label={props.label}>
        {props.options.map((o) => (
          <button
            key={o.id}
            aria-pressed={props.value === o.id}
            className={props.value === o.id ? styles.segActive : styles.seg}
            onClick={() => props.onChange(o.id)}
            type="button"
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  )
}

function Hero({ variant, image }: { variant: HeroId; image: string }) {
  const copy = (
    <div className={styles.heroCopy}>
      <p className={styles.eyebrow}>New season</p>
      <h1 className={styles.heroTitle}>Made to be noticed.</h1>
      <p className={styles.heroText}>
        One template, many storefronts. Switch theme and layout above to see
        how the same catalog can feel completely different.
      </p>
      <button className={styles.cta} type="button">
        Shop the collection
      </button>
    </div>
  )
  if (variant === 'banner') {
    return (
      <section
        className={`${styles.hero} ${styles.heroBanner}`}
        style={{ backgroundImage: `linear-gradient(90deg,rgba(0,0,0,.6),rgba(0,0,0,.1)),url(${image})` }}
      >
        {copy}
      </section>
    )
  }
  if (variant === 'centered') {
    return <section className={`${styles.hero} ${styles.heroCentered}`}>{copy}</section>
  }
  return (
    <section className={`${styles.hero} ${styles.heroSplit}`}>
      {copy}
      <img alt="" className={styles.heroImg} src={image} />
    </section>
  )
}

function Card({ product, variant }: { product: Product; variant: CardId }) {
  const price = (
    <span className={styles.price}>
      {formatCurrency(product.price)}
      {product.originalPrice ? (
        <s className={styles.was}>{formatCurrency(product.originalPrice)}</s>
      ) : null}
    </span>
  )
  if (variant === 'overlay') {
    return (
      <article className={styles.cardOverlay}>
        <img alt={product.name} src={product.image} />
        <div className={styles.overlayInfo}>
          <h3>{product.name}</h3>
          {price}
        </div>
      </article>
    )
  }
  return (
    <article className={variant === 'minimal' ? styles.cardMinimal : styles.card}>
      <div className={styles.imgWrap}>
        {product.badge && variant === 'classic' ? (
          <span className={styles.badge}>{product.badge}</span>
        ) : null}
        <img alt={product.name} src={product.image} />
      </div>
      <div className={styles.cardBody}>
        {variant === 'classic' ? <p className={styles.cat}>{product.category}</p> : null}
        <h3>{product.name}</h3>
        {variant === 'classic' ? <p className={styles.desc}>{product.description}</p> : null}
        {price}
        {variant === 'classic' ? (
          <button className={styles.cta} type="button">
            Add to bag
          </button>
        ) : null}
      </div>
    </article>
  )
}

export default function ShowcasePage() {
  const [themeId, setThemeId] = useState<ThemeId>('atelier')
  const [hero, setHero] = useState<HeroId>('split')
  const [grid, setGrid] = useState<GridId>('grid')
  const [card, setCard] = useState<CardId>('classic')
  const theme = themes.find((t) => t.id === themeId) ?? themes[0]
  const heroImage = catalogProducts[2]?.image ?? catalogProducts[0].image
  const [first, ...rest] = catalogProducts

  return (
    <div className={styles.shell}>
      <aside className={styles.panel}>
        <Link className={styles.back} to="/login">← Back to app</Link>
        <h2 className={styles.panelTitle}>Design showcase</h2>
        <p className={styles.panelCopy}>
          Mix a theme with layout variants. Everything below renders from the
          same product data.
        </p>
        <div className={styles.group}>
          <span className={styles.groupLabel}>Theme</span>
          <div className={styles.themeList}>
            {themes.map((t) => (
              <button
                key={t.id}
                aria-pressed={t.id === themeId}
                className={t.id === themeId ? styles.themeActive : styles.themeBtn}
                onClick={() => setThemeId(t.id)}
                type="button"
              >
                <strong>{t.name}</strong>
                <span>{t.tagline}</span>
              </button>
            ))}
          </div>
        </div>
        <Segmented label="Hero" value={hero} options={heroOptions} onChange={setHero} />
        <Segmented label="Product layout" value={grid} options={gridOptions} onChange={setGrid} />
        <Segmented label="Card style" value={card} options={cardOptions} onChange={setCard} />
        <p className={styles.bestFor}>Best for: {theme.bestFor}</p>
      </aside>

      <main className={styles.preview} style={themeStyle(theme)}>
        <header className={styles.nav}>
          <span className={styles.logo}>{theme.name.toUpperCase()}</span>
          <nav>
            <span>Shop</span>
            <span>Collections</span>
            <span>About</span>
            <span>Bag (0)</span>
          </nav>
        </header>
        <Hero variant={hero} image={heroImage} />
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Featured</h2>
          {grid === 'spotlight' ? (
            <div className={styles.spotlight}>
              <div className={styles.spotMain}>
                <Card product={first} variant={card} />
              </div>
              <div className={styles.spotSide}>
                {rest.slice(0, 4).map((p) => (
                  <Card key={p.id} product={p} variant={card} />
                ))}
              </div>
            </div>
          ) : (
            <div className={grid === 'list' ? styles.list : styles.grid}>
              {catalogProducts.map((p) => (
                <Card key={p.id} product={p} variant={card} />
              ))}
            </div>
          )}
        </section>
        <footer className={styles.footer}>© Template storefront · {theme.name} theme</footer>
      </main>
    </div>
  )
}
