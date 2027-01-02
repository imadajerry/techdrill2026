import { useState } from 'react'
import LoadingState from '../../components/feedback/LoadingState'
import ProductCard from '../../components/ui/ProductCard'
import SectionCard from '../../components/ui/SectionCard'
import { useAppState } from '../../context/AppStateContext'
import styles from './CustomerPages.module.css'

export default function ProductsPage() {
  const { isLoading, products } = useAppState()
  const [selectedCategory, setSelectedCategory] = useState('All')
  const productCategories = Array.from(
    new Set(products.map((product) => product.category)),
  )
  const categoryOptions = ['All', ...productCategories]

  const filteredProducts =
    selectedCategory === 'All'
      ? products
      : products.filter((product) => product.category === selectedCategory)

  return (
    <div className={styles.page}>
      <SectionCard
        title="Browse the collection"
      >
        <div className={styles.filterRow}>
          {categoryOptions.map((category) => (
            <button
              className={`${styles.filterButton} ${
                selectedCategory === category ? styles.filterActive : ''
              }`.trim()}
              aria-pressed={selectedCategory === category}
              key={category}
              onClick={() => setSelectedCategory(category)}
              type="button"
            >
              {category}
            </button>
          ))}
        </div>
        {isLoading && products.length === 0 ? (
          <LoadingState label="Loading the collection..." />
        ) : filteredProducts.length === 0 ? (
          <p className={styles.emptyState}>
            {selectedCategory === 'All'
              ? 'No products are available right now. Please check back soon.'
              : `Nothing in ${selectedCategory} right now. Try another category.`}
          </p>
        ) : (
          <div className={styles.productGrid}>
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </SectionCard>
    </div>
  )
}
