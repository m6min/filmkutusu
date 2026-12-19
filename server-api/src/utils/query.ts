import { HttpError } from '../middleware/errorHandler.js'
import type {
  Film,
  FilmSortOption,
  FilmSummary,
  PaginatedResponse,
} from '../types.js'

const VALID_SORTS: readonly FilmSortOption[] = [
  'popular',
  'rating_desc',
  'year_desc',
  'year_asc',
  'title_asc',
]

export function normalizeText(value: string): string {
  return value
    .toLocaleLowerCase('tr-TR')
    .replaceAll('ç', 'c')
    .replaceAll('ğ', 'g')
    .replaceAll('ı', 'i')
    .replaceAll('ö', 'o')
    .replaceAll('ş', 's')
    .replaceAll('ü', 'u')
    .trim()
}

export function slugifyTr(value: string): string {
  return normalizeText(value)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function toFilmSummary(film: Film): FilmSummary {
  return {
    id: film.id,
    tmdbId: film.tmdbId,
    title: film.title,
    originalTitle: film.originalTitle,
    year: film.year,
    runtime: film.runtime,
    director: film.director,
    genres: film.genres,
    studios: film.studios,
    posterUrl: film.posterUrl,
    backdropUrl: film.backdropUrl,
    posterColor: film.posterColor,
    voteAverage: film.voteAverage,
    rating: film.rating,
    voteCount: film.voteCount,
    popularity: film.popularity,
    featured: film.featured,
    trending: film.trending,
  }
}

export function getSingleQueryParam(value: unknown): string | undefined {
  if (typeof value === 'string') {
    const trimmed = value.trim()
    return trimmed.length > 0 ? trimmed : undefined
  }
  return undefined
}

export function parsePositiveInt(
  raw: string | undefined,
  fieldName: string,
  defaultValue: number,
  maxValue?: number
): number {
  if (raw === undefined) return defaultValue
  if (!/^\d+$/.test(raw)) {
    throw new HttpError(
      400,
      'BAD_REQUEST',
      `${fieldName} parametresi pozitif bir tam sayı olmalıdır.`,
      { [fieldName]: 'Geçersiz sayısal değer.' }
    )
  }
  const parsed = Number.parseInt(raw, 10)
  if (!Number.isFinite(parsed) || parsed < 1) {
    throw new HttpError(
      400,
      'BAD_REQUEST',
      `${fieldName} parametresi 1 veya daha büyük olmalıdır.`,
      { [fieldName]: 'En az 1 olmalıdır.' }
    )
  }
  if (maxValue !== undefined && parsed > maxValue) {
    return maxValue
  }
  return parsed
}

export function parseOptionalYear(raw: string | undefined): number | undefined {
  if (raw === undefined) return undefined
  if (!/^\d{4}$/.test(raw)) {
    throw new HttpError(
      400,
      'BAD_REQUEST',
      'year parametresi 4 haneli geçerli bir yıl olmalıdır.',
      { year: 'Örnek: 1994' }
    )
  }
  return Number.parseInt(raw, 10)
}

export function parseOptionalBoolean(
  raw: string | undefined,
  fieldName: string
): boolean | undefined {
  if (raw === undefined) return undefined
  const lower = raw.toLowerCase()
  if (lower === 'true' || lower === '1') return true
  if (lower === 'false' || lower === '0') return false
  throw new HttpError(
    400,
    'BAD_REQUEST',
    `${fieldName} parametresi true veya false olmalıdır.`,
    { [fieldName]: 'Geçersiz mantıksal değer.' }
  )
}

export function parseSortOption(raw: string | undefined): FilmSortOption {
  if (raw === undefined) return 'popular'
  if ((VALID_SORTS as readonly string[]).includes(raw)) {
    return raw as FilmSortOption
  }
  throw new HttpError(
    400,
    'BAD_REQUEST',
    `Geçersiz sıralama ölçütü: ${raw}. Geçerli değerler: ${VALID_SORTS.join(', ')}.`,
    { sort: 'Desteklenmeyen sıralama parametresi.' }
  )
}

export interface ParsedFilmQuery {
  q?: string
  genre?: string
  studio?: string
  year?: number
  featured?: boolean
  trending?: boolean
  sort: FilmSortOption
  page: number
  pageSize: number
}

export function parseFilmQuery(query: Record<string, unknown>): ParsedFilmQuery {
  const q = getSingleQueryParam(query.q)
  const genre = getSingleQueryParam(query.genre)
  const studio = getSingleQueryParam(query.studio)
  const year = parseOptionalYear(getSingleQueryParam(query.year))
  const featured = parseOptionalBoolean(getSingleQueryParam(query.featured), 'featured')
  const trending = parseOptionalBoolean(getSingleQueryParam(query.trending), 'trending')
  const sort = parseSortOption(getSingleQueryParam(query.sort))
  const page = parsePositiveInt(getSingleQueryParam(query.page), 'page', 1)
  const pageSize = parsePositiveInt(getSingleQueryParam(query.pageSize), 'pageSize', 20, 60)

  return {
    q,
    genre,
    studio,
    year,
    featured,
    trending,
    sort,
    page,
    pageSize,
  }
}

export function filterFilms(films: readonly Film[], query: ParsedFilmQuery): Film[] {
  const normalizedQ = query.q ? normalizeText(query.q) : undefined
  const normalizedGenre = query.genre ? slugifyTr(query.genre) : undefined
  const normalizedStudio = query.studio ? slugifyTr(query.studio) : undefined

  return films.filter((film) => {
    if (query.featured !== undefined && film.featured !== query.featured) return false
    if (query.trending !== undefined && film.trending !== query.trending) return false
    if (query.year !== undefined && film.year !== query.year) return false

    if (normalizedGenre) {
      const hasGenre = film.genres.some(
        (genreName) => slugifyTr(genreName) === normalizedGenre
      )
      if (!hasGenre) return false
    }

    if (normalizedStudio) {
      const hasStudio = film.studios.some(
        (studioName) => slugifyTr(studioName) === normalizedStudio
      )
      if (!hasStudio) return false
    }

    if (normalizedQ) {
      const haystack = [
        film.title,
        film.originalTitle,
        film.director,
        String(film.year),
        ...film.genres,
        ...film.studios,
        ...film.cast,
      ]
        .map(normalizeText)
        .join(' ')

      if (!haystack.includes(normalizedQ)) return false
    }

    return true
  })
}

export function sortFilms(films: readonly Film[], sort: FilmSortOption): Film[] {
  const copy = [...films]
  switch (sort) {
    case 'rating_desc':
      return copy.sort((a, b) => b.voteAverage - a.voteAverage || b.voteCount - a.voteCount)
    case 'year_desc':
      return copy.sort((a, b) => b.year - a.year || b.popularity - a.popularity)
    case 'year_asc':
      return copy.sort((a, b) => a.year - b.year || b.popularity - a.popularity)
    case 'title_asc':
      return copy.sort((a, b) => a.title.localeCompare(b.title, 'tr-TR'))
    case 'popular':
    default:
      return copy.sort((a, b) => b.popularity - a.popularity || b.voteCount - a.voteCount)
  }
}

export function paginate<T>(
  items: readonly T[],
  page: number,
  pageSize: number
): PaginatedResponse<T> {
  const totalItems = items.length
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize))
  const safePage = Math.min(page, totalPages)
  const start = (safePage - 1) * pageSize
  const slice = items.slice(start, start + pageSize)

  return {
    items: slice,
    pagination: {
      page: safePage,
      pageSize,
      totalItems,
      totalPages,
      hasNext: safePage < totalPages,
      hasPrev: safePage > 1,
    },
  }
}
