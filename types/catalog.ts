import type { FilmSummary } from './film'

export interface Genre {
  slug: string
  name: string
  description: string
  imageUrl: string | null
  imagePosition?: string
  imageCredit?: string
  imageSourceUrl?: string
  accentColor: string
  filmCount: number
  featuredOnHome?: boolean
}

export interface Studio {
  slug: string
  name: string
  country: string
  foundedYear: number | null
  description: string
  logoUrl: string | null
  filmCount: number
}

export interface CuratedCollection {
  slug: string
  title: string
  subtitle: string
  description: string
  curator: string
  coverUrl: string | null
  accentColor: string
  filmIds: string[]
}

export interface CuratedCollectionDetail extends CuratedCollection {
  films: FilmSummary[]
}

export interface Banner {
  id: string
  placement: 'hero' | 'discovery' | 'join'
  eyebrow?: string
  title: string
  highlight?: string
  description: string
  ctaLabel: string
  ctaTo: string
  secondaryLabel?: string
  secondaryTo?: string
  imageUrl: string | null
  photoCredit?: string
  photoSourceUrl?: string
}

export interface FaqItem {
  id: string
  category: string
  question: string
  answer: string
}

export interface CatalogFiltersMeta {
  genres: Array<Pick<Genre, 'slug' | 'name' | 'filmCount'>>
  studios: Array<Pick<Studio, 'slug' | 'name' | 'filmCount'>>
  years: number[]
  minYear: number
  maxYear: number
}

export interface SearchSuggestion {
  id: string
  type: 'film' | 'genre' | 'studio' | 'curated'
  label: string
  sublabel?: string
  slugOrId: string
  posterUrl?: string | null
}
