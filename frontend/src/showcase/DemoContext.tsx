/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useMemo, useState, type PropsWithChildren } from 'react'
import { catalogProducts } from '../mocks/products'
import { blurbs } from './copy'
import type { Product } from '../types/product'

export type Layout = 'grid' | 'list'

export type CartLine = { product: Product; size: string; qty: number }

type Demo = {
  base: string
  themeId: string
  layout: Layout
  products: Product[]
  lines: CartLine[]
  count: number
  total: number
  add: (product: Product, size: string) => void
  setQty: (id: string, size: string, qty: number) => void
}

const DemoContext = createContext<Demo | null>(null)

export function DemoProvider({
  base,
  layout,
  themeId,
  children,
}: PropsWithChildren<{ base: string; layout: Layout; themeId: string }>) {
  const [lines, setLines] = useState<CartLine[]>([])
  const value = useMemo<Demo>(
    () => ({
      base,
      themeId,
      layout,
      // Each theme ships its own illustrated product images (public/showcase/<theme>/).
      products: catalogProducts.map((p, i) => ({
        ...p,
        image: `/showcase/${themeId}/${p.id}.svg`,
        description: blurbs[themeId]?.[i] ?? p.description,
      })),
      lines,
      count: lines.reduce((n, l) => n + l.qty, 0),
      total: lines.reduce((n, l) => n + l.qty * l.product.price, 0),
      add: (product, size) =>
        setLines((cur) => {
          const hit = cur.find((l) => l.product.id === product.id && l.size === size)
          return hit
            ? cur.map((l) => (l === hit ? { ...l, qty: l.qty + 1 } : l))
            : [...cur, { product, size, qty: 1 }]
        }),
      setQty: (id, size, qty) =>
        setLines((cur) =>
          cur
            .map((l) => (l.product.id === id && l.size === size ? { ...l, qty } : l))
            .filter((l) => l.qty > 0),
        ),
    }),
    [base, layout, lines, themeId],
  )
  return <DemoContext.Provider value={value}>{children}</DemoContext.Provider>
}

export function useDemo() {
  const ctx = useContext(DemoContext)
  if (!ctx) throw new Error('useDemo must be used inside DemoProvider')
  return ctx
}
