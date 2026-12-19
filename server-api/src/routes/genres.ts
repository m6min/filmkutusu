import { Router } from 'express'
import type { CatalogStore } from '../data/catalogStore.js'
import { HttpError } from '../middleware/errorHandler.js'
import type {
  ApiResponse,
  FilmSummary,
  Genre,
  PaginatedResponse,
} from '../types.js'
import {
  filterFilms,
  getSingleQueryParam,
  paginate,
  parseFilmQuery,
  parseOptionalBoolean,
  slugifyTr,
  sortFilms,
  toFilmSummary,
} from '../utils/query.js'

export function createGenresRouter(store: CatalogStore): Router {
  const router = Router()

  router.get('/', (req, res) => {
    const featured = parseOptionalBoolean(
      getSingleQueryParam(req.query.featured),
      'featured'
    )
    const items =
      featured === undefined
        ? store.genres
        : store.genres.filter((genre) => Boolean(genre.featuredOnHome) === featured)

    const payload: ApiResponse<Genre[]> = {
      ok: true,
      data: items,
      meta: { timestamp: new Date().toISOString() },
    }
    res.json(payload)
  })

  router.get('/:slug', (req, res) => {
    const slug = slugifyTr(req.params.slug)
    const genre = store.genresBySlug.get(slug)
    if (!genre) {
      throw new HttpError(404, 'NOT_FOUND', `Tür bulunamadı: ${req.params.slug}`)
    }

    const payload: ApiResponse<Genre> = {
      ok: true,
      data: genre,
      meta: { timestamp: new Date().toISOString() },
    }
    res.json(payload)
  })

  router.get('/:slug/films', (req, res) => {
    const slug = slugifyTr(req.params.slug)
    const genre = store.genresBySlug.get(slug)
    if (!genre) {
      throw new HttpError(404, 'NOT_FOUND', `Tür bulunamadı: ${req.params.slug}`)
    }

    const query = parseFilmQuery({
      ...(req.query as Record<string, unknown>),
      genre: genre.name,
    })
    const filtered = filterFilms(store.films, query)
    const sorted = sortFilms(filtered, query.sort)
    const paged = paginate(sorted.map(toFilmSummary), query.page, query.pageSize)

    const payload: ApiResponse<PaginatedResponse<FilmSummary>> = {
      ok: true,
      data: paged,
      meta: { timestamp: new Date().toISOString() },
    }
    res.json(payload)
  })

  return router
}
