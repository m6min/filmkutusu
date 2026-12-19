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
