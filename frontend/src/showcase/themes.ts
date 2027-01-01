import type { CSSProperties } from 'react'

export type ThemeId = 'atelier' | 'street' | 'minimal' | 'pop'

export type ShowcaseTheme = {
  id: ThemeId
  name: string
  tagline: string
  bestFor: string
  vars: Record<string, string>
}

// Each theme is just a set of CSS variables. Swap or add one to create a new
// design direction without touching any component.
export const themes: ShowcaseTheme[] = [
  {
    id: 'atelier',
    name: 'Atelier',
    tagline: 'Warm, editorial, serif-led.',
    bestFor: 'Lifestyle and premium goods',
    vars: {
      '--sc-bg': '#f7f1e8',
      '--sc-surface': '#ffffff',
      '--sc-text': '#201913',
      '--sc-muted': '#6f6256',
      '--sc-accent': '#c8572b',
      '--sc-accent-text': '#ffffff',
      '--sc-border': 'rgba(93,72,55,0.16)',
      '--sc-radius': '20px',
      '--sc-font-display': "Georgia, 'Times New Roman', serif",
      '--sc-font-body': "'Segoe UI', Arial, sans-serif",
      '--sc-shadow': '0 20px 40px rgba(32,25,19,0.08)',
    },
  },
  {
    id: 'street',
    name: 'Streetwear',
    tagline: 'Dark, loud, high contrast.',
    bestFor: 'Drops, sneakers, youth brands',
    vars: {
      '--sc-bg': '#0e0e10',
      '--sc-surface': '#1a1a1e',
      '--sc-text': '#f5f5f5',
      '--sc-muted': '#9a9aa3',
      '--sc-accent': '#d4ff3a',
      '--sc-accent-text': '#0e0e10',
      '--sc-border': 'rgba(255,255,255,0.12)',
      '--sc-radius': '4px',
      '--sc-font-display': "Impact, 'Arial Black', sans-serif",
      '--sc-font-body': "'Helvetica Neue', Arial, sans-serif",
      '--sc-shadow': '0 0 0 1px rgba(255,255,255,0.06)',
    },
  },
  {
    id: 'minimal',
    name: 'Minimal',
    tagline: 'Monochrome, airy, product first.',
    bestFor: 'Electronics, furniture, catalogs',
    vars: {
      '--sc-bg': '#ffffff',
      '--sc-surface': '#fafafa',
      '--sc-text': '#111111',
      '--sc-muted': '#777777',
      '--sc-accent': '#111111',
      '--sc-accent-text': '#ffffff',
      '--sc-border': '#e6e6e6',
      '--sc-radius': '0px',
      '--sc-font-display': "'Helvetica Neue', Arial, sans-serif",
      '--sc-font-body': "'Helvetica Neue', Arial, sans-serif",
      '--sc-shadow': 'none',
    },
  },
  {
    id: 'pop',
    name: 'Playful Pop',
    tagline: 'Rounded, colourful, friendly.',
    bestFor: 'Kids, gifts, snacks, beauty',
    vars: {
      '--sc-bg': '#fff4fb',
      '--sc-surface': '#ffffff',
      '--sc-text': '#2b1b4a',
      '--sc-muted': '#7a6a99',
      '--sc-accent': '#ff4f9a',
      '--sc-accent-text': '#ffffff',
      '--sc-border': 'rgba(43,27,74,0.14)',
      '--sc-radius': '28px',
      '--sc-font-display': "'Trebuchet MS', 'Comic Sans MS', sans-serif",
      '--sc-font-body': "'Trebuchet MS', Arial, sans-serif",
      '--sc-shadow': '0 10px 0 rgba(255,79,154,0.18)',
    },
  },
]

export function themeStyle(theme: ShowcaseTheme): CSSProperties {
  return theme.vars as CSSProperties
}
