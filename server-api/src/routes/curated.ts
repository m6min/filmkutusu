import { Router } from 'express'
import type { CatalogStore } from '../data/catalogStore.js'
import { HttpError } from '../middleware/errorHandler.js'
import type {
  ApiResponse,
  CuratedCollection,
  CuratedCollectionDetail,
  Film,
} from '../types.js'
import { toFilmSummary } from '../utils/query.js'

export function createCuratedRouter(store: CatalogStore): Router {
  const router = Router()

  router.get('/', (_req, res) => {
    const payload: ApiResponse<CuratedCollection[]> = {
      ok: true,
      data: store.curated,
      meta: { timestamp: new Date().toISOString() },
    }
    res.json(payload)
  })

  router.get('/:slug', (req, res) => {
    const collection = store.curatedBySlug.get(req.params.slug)
    if (!collection) {
      throw new HttpError(404, 'NOT_FOUND', `Seçki bulunamadı: ${req.params.slug}`)
    }

    const films = collection.filmIds
      .map((id) => store.filmsById.get(id))
      .filter((item): item is Film => item !== undefined)
      .map(toFilmSummary)

    const detail: CuratedCollectionDetail = {
      ...collection,
      films,
    }

    const payload: ApiResponse<CuratedCollectionDetail> = {
      ok: true,
      data: detail,
      meta: { timestamp: new Date().toISOString() },
    }
    res.json(payload)
  })

  return router
}
