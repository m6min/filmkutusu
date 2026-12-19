import cors from 'cors'
import express, { type Express } from 'express'
import { loadCatalogStore, type CatalogStore } from './data/catalogStore.js'
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js'
import { createBannersRouter, createFaqRouter } from './routes/content.js'
import { createCuratedRouter } from './routes/curated.js'
import { createFilmsRouter } from './routes/films.js'
import { createGenresRouter } from './routes/genres.js'
import { createHealthRouter } from './routes/health.js'
import { createSearchRouter } from './routes/search.js'
import { createStudiosRouter } from './routes/studios.js'

export interface CreateAppOptions {
  store?: CatalogStore
  corsOrigins?: string[]
}

export function createApp(options: CreateAppOptions = {}): Express {
  const app = express()
  const store = options.store ?? loadCatalogStore()
  const allowedOrigins = options.corsOrigins ?? [
    'http://localhost:3000',
    'http://127.0.0.1:3000',
  ]

  app.disable('x-powered-by')
  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || allowedOrigins.includes('*') || allowedOrigins.includes(origin)) {
          callback(null, true)
          return
        }
        callback(null, false)
      },
      methods: ['GET', 'OPTIONS'],
    })
  )
  app.use(express.json())

  app.use('/api/health', createHealthRouter(store))
  app.use('/api/films', createFilmsRouter(store))
  app.use('/api/search', createSearchRouter(store))
  app.use('/api/genres', createGenresRouter(store))
  app.use('/api/studios', createStudiosRouter(store))
  app.use('/api/curated', createCuratedRouter(store))
  app.use('/api/banners', createBannersRouter(store))
  app.use('/api/faq', createFaqRouter(store))

  app.use(notFoundHandler)
  app.use(errorHandler)

  return app
}
