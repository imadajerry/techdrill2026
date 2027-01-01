import { ShoppingBag } from 'lucide-react'
import { Link } from 'react-router-dom'
import footer from '../../components/layout/StorefrontFooter.module.css'
import header from '../../components/layout/StorefrontHeader.module.css'
import card from '../../components/ui/ProductCard.module.css'
import page from '../../pages/customer/HomePage.module.css'
import { formatCurrency } from '../../utils/formatCurrency'
import { useDemo } from '../DemoContext'
import shell from './OriginalDesign.module.css'

// "Original" reuses the app's real CSS modules (header, home, product card,
// footer), so it stays recognisable as the live storefront. The extra editorial
// sections below are demo-only.
export function OriginalHeader() {
  const { base, count } = useDemo()
  return (
    <header className={header.header} style={{ position: 'static' }}>
      <Link className={header.brand} to={base}>TechDrill</Link>
      <nav aria-label="Main" className={header.nav}>
        <Link className={`${header.link} ${header.linkActive}`} to={base}>Home</Link>
        <Link className={header.link} to={`${base}/products`}>Shop</Link>
      </nav>
      <div className={header.actions}>
        <Link className={header.actionLink} to={`${base}/cart`}>
          <ShoppingBag size={18} /> Bag {count > 0 ? `(${count})` : ''}
        </Link>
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
            <p className={page.eyebrow}>The autumn edit</p>
            <h1 className={page.title}>Street-ready pairs with performance roots.</h1>
            <p className={page.copy}>
              Six pairs in honest materials and lived-in colours, built to move
              with you from the morning run to the last train home.
            </p>
            <div className={page.ctaRow}>
              <Link className={page.primaryCta} to={`${base}/products`}>Shop the edit</Link>
              <Link className={page.secondaryCta} to={`${base}/cart`}>View bag{count > 0 ? ` (${count})` : ''}</Link>
            </div>
          </div>
          <img alt={`${products[2]?.name}, shown on a warm studio plinth`} className={page.heroImage} height={480} src={products[2]?.image} width={480} />
        </section>

        <section aria-label="Our promises" className={page.stats}>
          {[
            ['Free shipping', 'On orders over ₹10,000'],
            ['30-day returns', 'Wear them. Swap them. No fuss.'],
            ['Built to last', 'Resoleable, repairable, re-loved'],
          ].map(([label, value]) => (
            <article className={page.statCard} key={label}>
              <p className={page.statLabel}>{label}</p>
              <p className={page.statValue} style={{ fontSize: '1.15rem' }}>{value}</p>
            </article>
          ))}
        </section>

        <section className={page.section}>
          <div className={page.sectionHeader}>
            <div>
              <h2 className={page.sectionTitle}>The everyday edit</h2>
              <p className={page.sectionCopy}>Considered shapes in warm, worn-in colours. Pick one and you&apos;re set for the season.</p>
            </div>
          </div>
          <div className={layout === 'list' ? shell.list : shell.grid3}>
            {products.map((p) => (
              <Link className={shell.cardLink} key={p.id} to={`${base}/products/${p.id}`}>
                <article className={`${card.card} ${layout === 'list' ? shell.rowCard : ''}`}>
                  <div className={card.imageWrap}>
                    <img alt={p.name} className={card.image} height={400} loading="lazy" src={p.image} width={400} />
                  </div>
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
                    <span className={shell.viewBtn}>View details</span>
                  </div>
                </article>
              </Link>
            ))}
          </div>
        </section>

        <section className={shell.band}>
          <img alt="Close-up of the Velocity Sprint's laces and toe" height={480} loading="lazy" src={`/showcase/original/${products[0]?.id}-detail.svg`} width={480} />
          <div>
            <p className={page.eyebrow}>Our craft</p>
            <h2 className={page.sectionTitle}>Made to be worn, not kept on a shelf.</h2>
            <ul className={shell.points}>
              <li><b>Honest materials.</b> Full-grain leather, recycled foam, organic cotton.</li>
              <li><b>Made slowly.</b> Small runs, so each pair gets a proper finish.</li>
              <li><b>Repair, don&apos;t replace.</b> Resoling and lace kits from ₹499.</li>
            </ul>
          </div>
        </section>

        <section aria-label="Reviews" className={shell.quotes}>
          {[
            ['“The most comfortable pair I own. I wore them straight out of the box.”', 'Aarav, Mumbai'],
            ['“Looks good with everything. The leather is softer than I expected.”', 'Meera, Bengaluru'],
            ['“Sizing was spot on and the swap was painless.”', 'Kabir, Delhi'],
          ].map(([q, who]) => (
            <figure key={who}>
              <blockquote>{q}</blockquote>
              <figcaption>{who} · ★★★★★</figcaption>
            </figure>
          ))}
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
            <p className={footer.copy}>Everyday footwear, made well. Designed in India, worn everywhere.</p>
          </section>
          <section className={footer.newsletterColumn}>
            <p className={footer.heading}>Get first look at new editions</p>
            <input aria-label="Email address" className={footer.input} placeholder="Your email address" readOnly />
          </section>
          <section className={footer.linksColumn}>
            <p className={footer.heading}>Help</p>
            <nav aria-label="Footer" className={footer.nav}>
              <span className={footer.navLink}>Size guide</span>
              <span className={footer.navLink}>Shipping &amp; returns</span>
              <span className={footer.navLink}>Contact us</span>
            </nav>
          </section>
        </div>
      </div>
    </footer>
  )
}
