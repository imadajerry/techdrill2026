import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { useDemo } from '../DemoContext'

export const sizes = ['UK 7', 'UK 8', 'UK 9', 'UK 10']

export function useListing() {
  const { products } = useDemo()
  const [cat, setCat] = useState('All')
  const cats = ['All', ...Array.from(new Set(products.map((p) => p.category)))]
  const shown = cat === 'All' ? products : products.filter((p) => p.category === cat)
  return { cat, setCat, cats, shown, products }
}

export function useDetail() {
  const { add, products, themeId } = useDemo()
  const { productId } = useParams()
  const product = products.find((p) => p.id === productId)
  const [size, setSize] = useState(sizes[1])
  const [added, setAdded] = useState(false)
  const related = products.filter((p) => p.id !== productId).slice(0, 3)
  return {
    product,
    detailImage: product ? `/showcase/${themeId}/${product.id}-detail.svg` : '',
    size,
    setSize,
    added,
    related,
    addToBag: () => {
      if (product) add(product, size)
      setAdded(true)
    },
  }
}

export function useBag() {
  const { lines, setQty, total } = useDemo()
  const savings = lines.reduce(
    (n, l) => n + Math.max(0, (l.product.originalPrice ?? l.product.price) - l.product.price) * l.qty,
    0,
  )
  const freeAt = 10000
  const shipping = lines.length === 0 || total >= freeAt ? 0 : 299
  return { lines, setQty, subtotal: total, savings, shipping, freeAt, grand: total + shipping, toFree: Math.max(0, freeAt - total) }
}
