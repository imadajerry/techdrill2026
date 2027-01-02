import { Link } from 'react-router-dom'
import ProductCard from '../../components/ui/ProductCard'
import { useAppState } from '../../context/AppStateContext'
import styles from './HomePage.module.css'

export default function HomePage() {
  const { cartCount, favouriteProducts, featuredProducts, recommendedProducts } =
    useAppState()

  return (
    <div>
      <section className={styles.hero}>
        <div className={styles.container}>
          <p className={styles.eyebrow}>Fresh arrivals</p>
          <h1 className={styles.title}>Street-ready pairs with performance roots.</h1>
          <p className={styles.copy}>
            The customer storefront now runs without seeded catalog fixtures, so
            the live collection can come directly from backend inventory data.
          </p>
          <div className={styles.ctaRow}>
            <Link className={styles.primaryCta} to="/products">
              Shop collection
            </Link>
            <Link className={styles.secondaryCta} to="/orders">
              Track orders
            </Link>
          </div>
        </div>
        <img
          alt="Premium sneaker storefront hero"
          className={styles.heroImage}
          src="https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?auto=format&fit=crop&w=1200&q=80"
        />
      </section>

      <section className={styles.stats}>
        <article className={styles.statCard}>
          <p className={styles.statLabel}>Recommended for you</p>
          <p className={styles.statValue}>{recommendedProducts.length} picks</p>
        </article>
        <article className={styles.statCard}>
          <p className={styles.statLabel}>Items in bag</p>
          <p className={styles.statValue}>{cartCount}</p>
        </article>
        <article className={styles.statCard}>
          <p className={styles.statLabel}>Saved picks</p>
          <p className={styles.statValue}>{favouriteProducts.length}</p>
        </article>
      </section>

      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <div>
            <h2 className={styles.sectionTitle}>Featured drop</h2>
            <p className={styles.sectionCopy}>
              Featured products render from the shared product contract without
              any frontend-only seed data.
            </p>
          </div>
        </div>
        <div className={styles.grid}>
          {featuredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {recommendedProducts.length > 0 ? (
        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <div>
              <h2 className={styles.sectionTitle}>Recommended for you</h2>
              <p className={styles.sectionCopy}>
                Based on what you bag, browse and what shoppers buy together.
              </p>
            </div>
          </div>
          <div className={styles.grid}>
            {recommendedProducts.slice(0, 6).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  )
}
