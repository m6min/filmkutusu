import { Router } from 'express'
import type { CatalogStore } from '../data/catalogStore.js'
import type { ApiResponse, Banner, FaqItem } from '../types.js'
import { getSingleQueryParam, normalizeText } from '../utils/query.js'

export function createBannersRouter(store: CatalogStore): Router {
  const router = Router()

  router.get('/', (req, res) => {
    const placement = getSingleQueryParam(req.query.placement)
    const items = placement
      ? store.banners.filter((banner) => banner.placement === placement)
      : store.banners

    const payload: ApiResponse<Banner[]> = {
      ok: true,
      data: items,
      meta: { timestamp: new Date().toISOString() },
    }
    res.json(payload)
  })

  return router
}

export function createFaqRouter(store: CatalogStore): Router {
  const router = Router()

  router.get('/', (req, res) => {
    const category = getSingleQueryParam(req.query.category)
    const normalizedCategory = category ? normalizeText(category) : undefined
    const items = normalizedCategory
      ? store.faq.filter((item) => normalizeText(item.category) === normalizedCategory)
      : store.faq

    const payload: ApiResponse<FaqItem[]> = {
      ok: true,
      data: items,
      meta: { timestamp: new Date().toISOString() },
    }
    res.json(payload)
  })

  return router
}
