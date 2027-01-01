export type HeroId = 'split' | 'centered' | 'banner'
export type GridId = 'grid' | 'list' | 'spotlight'
export type CardId = 'classic' | 'overlay' | 'minimal'

export const heroOptions: { id: HeroId; label: string }[] = [
  { id: 'split', label: 'Split' },
  { id: 'centered', label: 'Centered' },
  { id: 'banner', label: 'Full banner' },
]

export const gridOptions: { id: GridId; label: string }[] = [
  { id: 'grid', label: 'Grid' },
  { id: 'list', label: 'List' },
  { id: 'spotlight', label: 'Spotlight' },
]

export const cardOptions: { id: CardId; label: string }[] = [
  { id: 'classic', label: 'Classic' },
  { id: 'overlay', label: 'Image overlay' },
  { id: 'minimal', label: 'Minimal' },
]
