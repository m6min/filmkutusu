import { Router } from 'express'
import type { CatalogStore } from '../data/catalogStore.js'
import type { ApiResponse, HealthStatus } from '../types.js'

export function createHealthRouter(store: CatalogStore): Router {
  const router = Router()

  router.get('/', (_req, res) => {
    const timestamp = new Date().toISOString()
    const payload: ApiResponse<HealthStatus> = {
      ok: true,
      data: {
        status: 'ok',
        service: 'filmkutusu-api',
        timestamp,
        counts: {
          films: store.films.length,
          genres: store.genres.length,
          studios: store.studios.length,
          curated: store.curated.length,
          banners: store.banners.length,
          faq: store.faq.length,
        },
      },
      meta: { timestamp },
    }
    res.json(payload)
  })

  return router
}
