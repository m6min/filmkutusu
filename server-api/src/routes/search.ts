import { Router } from 'express'
import type { CatalogStore } from '../data/catalogStore.js'
import type { ApiResponse, SearchSuggestion } from '../types.js'
import {
  getSingleQueryParam,
  normalizeText,
  parsePositiveInt,
} from '../utils/query.js'

export function createSearchRouter(store: CatalogStore): Router {
  const router = Router()

  router.get('/suggestions', (req, res) => {
    const rawQ = getSingleQueryParam(req.query.q)
    const limit = parsePositiveInt(
      getSingleQueryParam(req.query.limit),
      'limit',
      8,
      20
    )

    if (!rawQ) {
      const payload: ApiResponse<SearchSuggestion[]> = {
        ok: true,
        data: [],
        meta: { timestamp: new Date().toISOString() },
      }
      res.json(payload)
      return
    }

    const q = normalizeText(rawQ)
    const suggestions: SearchSuggestion[] = []

    for (const film of store.films) {
      if (suggestions.length >= limit) break
      const match =
        normalizeText(film.title).includes(q) ||
        normalizeText(film.originalTitle).includes(q) ||
        normalizeText(film.director).includes(q)
      if (match) {
        suggestions.push({
          id: `film-${film.id}`,
          type: 'film',
          label: film.title,
          sublabel: `${film.year} · ${film.director}`,
          slugOrId: film.id,
          posterUrl: film.posterUrl,
        })
      }
    }

    for (const genre of store.genres) {
      if (suggestions.length >= limit) break
      if (normalizeText(genre.name).includes(q) || genre.slug.includes(q)) {
        suggestions.push({
          id: `genre-${genre.slug}`,
          type: 'genre',
          label: genre.name,
          sublabel: `Tür · ${genre.filmCount} film`,
          slugOrId: genre.slug,
        })
      }
    }

    for (const studio of store.studios) {
      if (suggestions.length >= limit) break
      if (normalizeText(studio.name).includes(q) || studio.slug.includes(q)) {
        suggestions.push({
          id: `studio-${studio.slug}`,
          type: 'studio',
          label: studio.name,
          sublabel: `Stüdyo · ${studio.filmCount} film`,
          slugOrId: studio.slug,
        })
      }
    }

    for (const col of store.curated) {
      if (suggestions.length >= limit) break
      if (normalizeText(col.title).includes(q) || col.slug.includes(q)) {
        suggestions.push({
          id: `curated-${col.slug}`,
          type: 'curated',
          label: col.title,
          sublabel: `Seçki · ${col.filmIds.length} film`,
          slugOrId: col.slug,
        })
      }
    }

    const payload: ApiResponse<SearchSuggestion[]> = {
      ok: true,
      data: suggestions.slice(0, limit),
      meta: { timestamp: new Date().toISOString() },
    }
    res.json(payload)
  })

  return router
}
