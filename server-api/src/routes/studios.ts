import { Router } from 'express'
import type { CatalogStore } from '../data/catalogStore.js'
import { HttpError } from '../middleware/errorHandler.js'
import type {
  ApiResponse,
  FilmSummary,
  PaginatedResponse,
  Studio,
} from '../types.js'
import {
  filterFilms,
  paginate,
  parseFilmQuery,
  slugifyTr,
  sortFilms,
  toFilmSummary,
} from '../utils/query.js'

export function createStudiosRouter(store: CatalogStore): Router {
  const router = Router()

  router.get('/', (_req, res) => {
    const payload: ApiResponse<Studio[]> = {
      ok: true,
      data: store.studios,
      meta: { timestamp: new Date().toISOString() },
    }
    res.json(payload)
  })

  router.get('/:slug', (req, res) => {
    const slug = slugifyTr(req.params.slug)
    const studio = store.studiosBySlug.get(slug)
    if (!studio) {
      throw new HttpError(404, 'NOT_FOUND', `Stüdyo bulunamadı: ${req.params.slug}`)
    }

    const payload: ApiResponse<Studio> = {
      ok: true,
      data: studio,
      meta: { timestamp: new Date().toISOString() },
    }
    res.json(payload)
  })

  router.get('/:slug/films', (req, res) => {
    const slug = slugifyTr(req.params.slug)
    const studio = store.studiosBySlug.get(slug)
    if (!studio) {
      throw new HttpError(404, 'NOT_FOUND', `Stüdyo bulunamadı: ${req.params.slug}`)
    }

    const query = parseFilmQuery({
      ...(req.query as Record<string, unknown>),
      studio: studio.name,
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
