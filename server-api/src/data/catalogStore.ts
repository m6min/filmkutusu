import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import type {
  Banner,
  CatalogFiltersMeta,
  CuratedCollection,
  FaqItem,
  Film,
  Genre,
  Studio,
} from '../types.js'
import { slugifyTr } from '../utils/query.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const DEFAULT_DATA_DIR = path.resolve(__dirname, '../../data')

export interface CatalogStore {
  films: Film[]
  filmsById: Map<string, Film>
  genres: Genre[]
  genresBySlug: Map<string, Genre>
  studios: Studio[]
  studiosBySlug: Map<string, Studio>
  curated: CuratedCollection[]
  curatedBySlug: Map<string, CuratedCollection>
  banners: Banner[]
  faq: FaqItem[]
  filtersMeta: CatalogFiltersMeta
}

function readJson<T>(dataDir: string, fileName: string): T {
  const fullPath = path.join(dataDir, fileName)
  if (!fs.existsSync(fullPath)) {
    throw new Error(`Veri dosyası bulunamadı: ${fullPath}`)
  }
  const raw = fs.readFileSync(fullPath, 'utf8')
  return JSON.parse(raw) as T
}

export function loadCatalogStore(dataDir: string = DEFAULT_DATA_DIR): CatalogStore {
  const films = readJson<Film[]>(dataDir, 'films.json')
  const genres = readJson<Genre[]>(dataDir, 'genres.json')
  const studios = readJson<Studio[]>(dataDir, 'studios.json')
  const curated = readJson<CuratedCollection[]>(dataDir, 'curated.json')
  const banners = readJson<Banner[]>(dataDir, 'banners.json')
  const faq = readJson<FaqItem[]>(dataDir, 'faq.json')

  const filmsById = new Map<string, Film>(films.map((film) => [film.id, film]))
  const genresBySlug = new Map<string, Genre>(
    genres.map((genre) => [slugifyTr(genre.slug), genre])
  )
  const studiosBySlug = new Map<string, Studio>(
    studios.map((studio) => [slugifyTr(studio.slug), studio])
  )
  const curatedBySlug = new Map<string, CuratedCollection>(
    curated.map((item) => [item.slug, item])
  )

  const years = Array.from(new Set(films.map((film) => film.year))).sort((a, b) => b - a)
  const minYear = years.length > 0 ? years[years.length - 1] ?? 1900 : 1900
  const maxYear = years.length > 0 ? years[0] ?? new Date().getFullYear() : new Date().getFullYear()

  const filtersMeta: CatalogFiltersMeta = {
    genres: genres.map((genre) => ({
      slug: genre.slug,
      name: genre.name,
      filmCount: genre.filmCount,
    })),
    studios: studios.map((studio) => ({
      slug: studio.slug,
      name: studio.name,
      filmCount: studio.filmCount,
    })),
    years,
    minYear,
    maxYear,
  }

  return {
    films,
    filmsById,
    genres,
    genresBySlug,
    studios,
    studiosBySlug,
    curated,
    curatedBySlug,
    banners,
    faq,
    filtersMeta,
  }
}
