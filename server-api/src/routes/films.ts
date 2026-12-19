import { Router } from 'express'
import type { CatalogStore } from '../data/catalogStore.js'
import { HttpError } from '../middleware/errorHandler.js'
import type {
  ApiResponse,
  CatalogFiltersMeta,
  Film,
  FilmSummary,
  PaginatedResponse,
} from '../types.js'
import {
  filterFilms,
  getSingleQueryParam,
  paginate,
  parseFilmQuery,
  parsePositiveInt,
  sortFilms,
  toFilmSummary,
} from '../utils/query.js'

export function createFilmsRouter(store: CatalogStore): Router {
  const router = Router()

  router.get('/', (req, res) => {
    const query = parseFilmQuery(req.query as Record<string, unknown>)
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

  router.get('/featured', (req, res) => {
    const limit = parsePositiveInt(
      getSingleQueryParam(req.query.limit),
      'limit',
      6,
      24
    )
    const featured = store.films
      .filter((film) => film.featured)
      .sort((a, b) => b.popularity - a.popularity)
      .slice(0, limit)
      .map(toFilmSummary)

    const payload: ApiResponse<FilmSummary[]> = {
      ok: true,
      data: featured,
      meta: { timestamp: new Date().toISOString() },
    }
    res.json(payload)
  })

  router.get('/trending', (req, res) => {
    const limit = parsePositiveInt(
      getSingleQueryParam(req.query.limit),
      'limit',
      8,
      24
    )
    const trending = store.films
      .filter((film) => film.trending)
      .sort((a, b) => b.popularity - a.popularity)
      .slice(0, limit)
      .map(toFilmSummary)

    const payload: ApiResponse<FilmSummary[]> = {
      ok: true,
      data: trending,
      meta: { timestamp: new Date().toISOString() },
    }
    res.json(payload)
  })

  router.get('/filters', (_req, res) => {
    const payload: ApiResponse<CatalogFiltersMeta> = {
      ok: true,
      data: store.filtersMeta,
      meta: { timestamp: new Date().toISOString() },
    }
    res.json(payload)
  })

  router.get('/:id', (req, res) => {
    const id = req.params.id
    const film = store.filmsById.get(id)
    if (!film) {
      throw new HttpError(404, 'NOT_FOUND', `Film bulunamadı: ${id}`)
    }

    const payload: ApiResponse<Film> = {
      ok: true,
      data: film,
      meta: { timestamp: new Date().toISOString() },
    }
    res.json(payload)
  })

  router.get('/:id/similar', (req, res) => {
    const id = req.params.id
    const film = store.filmsById.get(id)
    if (!film) {
      throw new HttpError(404, 'NOT_FOUND', `Film bulunamadı: ${id}`)
    }

    const limit = parsePositiveInt(
      getSingleQueryParam(req.query.limit),
      'limit',
      6,
      12
    )
    const similar = film.similarIds
      .map((simId) => store.filmsById.get(simId))
      .filter((item): item is Film => item !== undefined)
      .slice(0, limit)
      .map(toFilmSummary)

    const payload: ApiResponse<FilmSummary[]> = {
      ok: true,
      data: similar,
      meta: { timestamp: new Date().toISOString() },
    }
    res.json(payload)
  })

  return router
}
