import type { ComponentType } from 'react'
import minimal from './designs/MinimalDesign.module.css'
import { MinimalFooter, MinimalHeader, MinimalHome } from './designs/MinimalDesign'
import original from './designs/OriginalDesign.module.css'
import { OriginalFooter, OriginalHeader, OriginalHome } from './designs/OriginalDesign'
import pop from './designs/PopDesign.module.css'
import { PopFooter, PopHeader, PopHome } from './designs/PopDesign'
import street from './designs/StreetDesign.module.css'
import { StreetFooter, StreetHeader, StreetHome } from './designs/StreetDesign'

import { MinimalCart, MinimalDetail, MinimalListing } from './shop/MinimalShop'
import { OriginalCart, OriginalDetail, OriginalListing } from './shop/OriginalShop'
import { PopCart, PopDetail, PopListing } from './shop/PopShop'
import { StreetCart, StreetDetail, StreetListing } from './shop/StreetShop'

export type DemoTheme = {
  id: string
  name: string
  tagline: string
  bestFor: string
  features: string[]
  wrapClass: string
  Header: ComponentType
  Footer: ComponentType
  Home: ComponentType
  Listing: ComponentType
  Detail: ComponentType
  Cart: ComponentType
}

// A theme = its own header, footer, home, listing, product and bag pages,
// and// its own listing, product and bag pages.
// To add a theme: build those components and add an entry here.
export const demoThemes: DemoTheme[] = [
  {
    id: 'original',
    name: 'TechDrill Original',
    tagline: 'Warm, rounded and editorial. The current app look.',
    bestFor: 'Premium lifestyle and footwear',
    features: ['Pill header', 'Serif display type', 'Stats strip'],
    wrapClass: original.wrap,
    Header: OriginalHeader,
    Footer: OriginalFooter,
    Home: OriginalHome,
    Listing: OriginalListing,
    Detail: OriginalDetail,
    Cart: OriginalCart,
  },
  {
    id: 'street',
    name: 'Streetwear Drop',
    tagline: 'Hard borders, a ticker and a drop countdown.',
    bestFor: 'Limited drops and youth brands',
    features: ['Marquee ticker', 'Drop countdown', 'Numbered grid'],
    wrapClass: street.wrap,
    Header: StreetHeader,
    Footer: StreetFooter,
    Home: StreetHome,
    Listing: StreetListing,
    Detail: StreetDetail,
    Cart: StreetCart,
  },
  {
    id: 'minimal',
    name: 'Minimal Gallery',
    tagline: 'Editorial whitespace and an index-style catalogue.',
    bestFor: 'Furniture, electronics, design-led goods',
    features: ['Oversized light type', 'Lead product', 'Index list'],
    wrapClass: minimal.wrap,
    Header: MinimalHeader,
    Footer: MinimalFooter,
    Home: MinimalHome,
    Listing: MinimalListing,
    Detail: MinimalDetail,
    Cart: MinimalCart,
  },
  {
    id: 'pop',
    name: 'Playful Pop',
    tagline: 'Chunky outlines, stickers and bright tinted cards.',
    bestFor: 'Kids, gifts, beauty and snacks',
    features: ['Sticker badges', 'Tilted cards', 'Category pills'],
    wrapClass: pop.wrap,
    Header: PopHeader,
    Footer: PopFooter,
    Home: PopHome,
    Listing: PopListing,
    Detail: PopDetail,
    Cart: PopCart,
  },
]
