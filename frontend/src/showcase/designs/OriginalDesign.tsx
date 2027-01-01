import { Heart, ShoppingBag } from 'lucide-react'
import footer from '../../components/layout/StorefrontFooter.module.css'
import header from '../../components/layout/StorefrontHeader.module.css'
import card from '../../components/ui/ProductCard.module.css'
import page from '../../pages/customer/HomePage.module.css'
import { Link } from 'react-router-dom'
import { useDemo } from '../DemoContext'
import { formatCurrency } from '../../utils/formatCurrency'
import shell from './OriginalDesign.module.css'

// "Original" renders the app's real storefront look: it reuses the CSS modules
// of StorefrontHeader, HomePage, ProductCard and StorefrontFooter directly, so
// it can never drift from the production design.
export function OriginalHeader() {
  const { base, count } = useDemo()
  return (
    <header className={header.header} style={{ position: 'static' }}>
        <Link className={header.brand} to={base}>TechDrill</Link>
        <nav className={header.nav}>
          <Link className={`${header.link} ${header.linkActive}`} to={base}>Home</Link>
          <Link className={header.link} to={`${base}/products`}>Shop</Link>
                  </nav>
        <div className={header.actions}>
          <Link className={header.actionLink} to={`${base}/cart`}>
            <ShoppingBag size={18} /> Cart {count > 0 ? `(${count})` : ''}
          </Link>
          <span className={header.button}>Account</span>
        </div>
      </header>
  )
}

export function OriginalHome() {
  const { base, count, layout, products } = useDemo()
  return (
    <div>
      <div className={shell.content}>
        <section className={page.hero}>
          <div className={page.container}>
            <p className={page.eyebrow}>Fresh arrivals</p>
            <h1 className={page.title}>Street-ready pairs with performance roots.</h1>
            <p className={page.copy}>
              Premium storefront experiences for sharp product drops, clean
              browsing, and fast customer journeys.
            </p>
            <div className={page.ctaRow}>
              <Link className={page.primaryCta} to={`${base}/products`}>Shop collection</Link>
              <Link className={page.secondaryCta} to={`${base}/cart`}>View bag</Link>
            </div>
          </div>
          <img alt="" className={page.heroImage} src={products[2]?.image} />
        </section>

        <section className={page.stats}>
          {[
            ['Recommended for you', `${products.length} live picks`],
            ['Items in bag', String(count)],
            ['Saved picks', '2'],
          ].map(([label, value]) => (
            <article className={page.statCard} key={label}>
              <p className={page.statLabel}>{label}</p>
              <p className={page.statValue}>{value}</p>
            </article>
          ))}
        </section>

        <section className={page.section}>
          <div className={page.sectionHeader}>
            <div>
              <h2 className={page.sectionTitle}>Featured drop</h2>
              <p className={page.sectionCopy}>
                Rounded surfaces, serif display type and a warm terracotta accent.
              </p>
            </div>
          </div>
          <div className={layout === 'list' ? shell.list : page.grid}>
            {products.map((p) => (
              <Link to={`${base}/products/${p.id}`} style={{ textDecoration: 'none' }} key={p.id}>
              <article className={`${card.card} ${layout === 'list' ? shell.rowCard : ''}`}>
                <div className={card.imageWrap}>
                  <img alt={p.name} className={card.image} src={p.image} />
                </div>
                <div className={card.content}>
                  <p className={card.category}>{p.category}</p>
                  <h3 className={card.name}>{p.name}</h3>
                  <p className={card.description}>{p.description}</p>
                  <div className={card.footer}>
                    <div className={card.priceGroup}>
                      <span className={card.price}>{formatCurrency(p.price)}</span>
                      {p.originalPrice ? (
                        <span className={card.originalPrice}>{formatCurrency(p.originalPrice)}</span>
                      ) : null}
                    </div>
                    <span className={card.badge}>{p.stock} left</span>
                  </div>
                  <div className={card.actions}>
                    <span className={card.primaryButton}>
                      <ShoppingBag size={16} /> Add to bag
                    </span>
                    <span className={card.secondaryButton}>
                      <Heart size={16} /> Save
                    </span>
                  </div>
                </div>
              </article>
              </Link>
            ))}
          </div>
        </section>
      </div>

    </div>
  )
}

export function OriginalFooter() {
  return (
      <footer className={footer.footer}>
        <div className={footer.inner}>
          <div className={footer.grid}>
            <section className={footer.brandColumn}>
              <span className={footer.brand}>TechDrill</span>
              <p className={footer.copy}>
                Premium storefront experiences for sharp product drops, clean
                browsing, and fast customer journeys.
              </p>
            </section>
            <section className={footer.newsletterColumn}>
              <p className={footer.heading}>Subscribe to our newsletter</p>
              <input className={footer.input} placeholder="Enter Email..." readOnly />
            </section>
            <section className={footer.linksColumn}>
              <p className={footer.heading}>Quick Links</p>
              <nav className={footer.nav}>
                <span className={footer.navLink}>Home</span>
                <span className={footer.navLink}>Shop</span>
                <span className={footer.navLink}>Contact</span>
              </nav>
            </section>
          </div>
        </div>
      </footer>
  )
}
