export interface FilmSummary {
  id: string
  tmdbId: number
  title: string
  originalTitle: string
  year: number
  runtime: number | null
  director: string
  genres: string[]
  studios: string[]
  posterUrl: string | null
  backdropUrl: string | null
  posterColor: string
  voteAverage: number
  rating: number
  voteCount: number
  popularity: number
  featured: boolean
  trending: boolean
}

export interface Film extends FilmSummary {
  overview: string
  tagline: string
  releaseDate: string
  originalLanguage: string
  countries: string[]
  cast: string[]
  similarIds: string[]
}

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

export type ApiErrorCode =
  | 'BAD_REQUEST'
  | 'NOT_FOUND'
  | 'VALIDATION_ERROR'
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'INTERNAL_ERROR'
  | 'NETWORK_ERROR'

export interface ApiError {
  code: ApiErrorCode
  message: string
  statusCode: number
  details?: Record<string, string>
}

export interface ApiMeta {
  timestamp: string
  requestId?: string
}

export interface ApiResponse<T> {
  ok: true
  data: T
  meta?: ApiMeta
}

export interface ApiErrorResponse {
  ok: false
  error: ApiError
}

export interface PaginationMeta {
  page: number
  pageSize: number
  totalItems: number
  totalPages: number
  hasNext: boolean
  hasPrev: boolean
}

export interface PaginatedResponse<T> {
  items: T[]
  pagination: PaginationMeta
}

export type FilmSortOption =
  | 'popular'
  | 'rating_desc'
  | 'year_desc'
  | 'year_asc'
  | 'title_asc'

export interface FilmQueryParams {
  q?: string
  genre?: string
  studio?: string
  year?: number
  featured?: boolean
  trending?: boolean
  sort?: FilmSortOption
  page?: number
  pageSize?: number
}

export interface HealthStatus {
  status: 'ok'
  service: string
  timestamp: string
  counts: {
    films: number
    genres: number
    studios: number
    curated: number
    banners: number
    faq: number
  }
}
