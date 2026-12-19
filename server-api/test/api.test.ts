import request from 'supertest'
import { describe, expect, it } from 'vitest'
import { createApp } from '../src/app.js'
import type {
  ApiErrorResponse,
  ApiResponse,
  Banner,
  CatalogFiltersMeta,
  CuratedCollection,
  CuratedCollectionDetail,
  FaqItem,
  Film,
  FilmSummary,
  Genre,
  HealthStatus,
  PaginatedResponse,
  SearchSuggestion,
  Studio,
} from '../src/types.js'

const app = createApp()

describe('filmkutusu server-api', () => {
  it('GET /api/health minimum veri sayılarını ve ok durumunu döndürür', async () => {
    const res = await request(app).get('/api/health').expect(200)
    const body = res.body as ApiResponse<HealthStatus>
    expect(body.ok).toBe(true)
    expect(body.data.status).toBe('ok')
    expect(body.data.service).toBe('filmkutusu-api')
    expect(body.data.counts.films).toBeGreaterThanOrEqual(120)
    expect(body.data.counts.genres).toBeGreaterThanOrEqual(15)
    expect(body.data.counts.studios).toBeGreaterThanOrEqual(10)
    expect(body.data.counts.curated).toBeGreaterThanOrEqual(6)
    expect(body.data.counts.banners).toBeGreaterThanOrEqual(3)
    expect(body.data.counts.faq).toBeGreaterThanOrEqual(10)
  })

  it('GET /api/films sayfalama, filtreleme ve sıralama uygular', async () => {
    const res = await request(app)
      .get('/api/films?page=1&pageSize=10&sort=rating_desc')
      .expect(200)
    const body = res.body as ApiResponse<PaginatedResponse<FilmSummary>>
    expect(body.ok).toBe(true)
    expect(body.data.items.length).toBe(10)
    expect(body.data.pagination.page).toBe(1)
    expect(body.data.pagination.pageSize).toBe(10)
    expect(body.data.pagination.totalItems).toBeGreaterThanOrEqual(120)
    expect(body.data.pagination.hasNext).toBe(true)
    expect(body.data.pagination.hasPrev).toBe(false)

    const ratings = body.data.items.map((item) => item.voteAverage)
    for (let i = 1; i < ratings.length; i += 1) {
      expect(ratings[i]!).toBeLessThanOrEqual(ratings[i - 1]!)
    }

    const filteredRes = await request(app)
      .get('/api/films?featured=true&pageSize=6')
      .expect(200)
    const filteredBody = filteredRes.body as ApiResponse<PaginatedResponse<FilmSummary>>
    expect(filteredBody.data.items.length).toBeGreaterThan(0)
    expect(filteredBody.data.items.every((film) => film.featured)).toBe(true)
  })

  it('GET /api/films geçersiz parametrelerde 400 döndürür', async () => {
    const sortRes = await request(app).get('/api/films?sort=gecersiz').expect(400)
    expect((sortRes.body as ApiErrorResponse).ok).toBe(false)
    expect((sortRes.body as ApiErrorResponse).error.code).toBe('BAD_REQUEST')

    const pageRes = await request(app).get('/api/films?page=abc').expect(400)
    expect((pageRes.body as ApiErrorResponse).error.statusCode).toBe(400)

    const yearRes = await request(app).get('/api/films?year=99').expect(400)
    expect((yearRes.body as ApiErrorResponse).error.code).toBe('BAD_REQUEST')
  })

  it('GET /api/films/featured, trending, filters, :id ve :id/similar çalışır', async () => {
    const featuredRes = await request(app).get('/api/films/featured?limit=5').expect(200)
    const featuredBody = featuredRes.body as ApiResponse<FilmSummary[]>
    expect(featuredBody.data.length).toBe(5)
    expect(featuredBody.data.every((item) => item.featured)).toBe(true)

    const trendingRes = await request(app).get('/api/films/trending?limit=6').expect(200)
    const trendingBody = trendingRes.body as ApiResponse<FilmSummary[]>
    expect(trendingBody.data.length).toBe(6)
    expect(trendingBody.data.every((item) => item.trending)).toBe(true)

    const filtersRes = await request(app).get('/api/films/filters').expect(200)
    const filtersBody = filtersRes.body as ApiResponse<CatalogFiltersMeta>
    expect(filtersBody.data.genres.length).toBeGreaterThanOrEqual(15)
    expect(filtersBody.data.studios.length).toBeGreaterThanOrEqual(10)
    expect(filtersBody.data.years.length).toBeGreaterThan(0)

    const targetId = featuredBody.data[0]!.id
    const detailRes = await request(app).get(`/api/films/${targetId}`).expect(200)
    const detailBody = detailRes.body as ApiResponse<Film>
    expect(detailBody.data.id).toBe(targetId)
    expect(detailBody.data.overview.length).toBeGreaterThan(0)

    const similarRes = await request(app).get(`/api/films/${targetId}/similar?limit=4`).expect(200)
    const similarBody = similarRes.body as ApiResponse<FilmSummary[]>
    expect(similarBody.data.length).toBeGreaterThan(0)
    expect(similarBody.data.every((item) => item.id !== targetId)).toBe(true)

    await request(app).get('/api/films/tmdb-olmayan-id').expect(404)
    await request(app).get('/api/films/tmdb-olmayan-id/similar').expect(404)
  })

  it('GET /api/search/suggestions sonuç üretir', async () => {
    const emptyRes = await request(app).get('/api/search/suggestions').expect(200)
    expect((emptyRes.body as ApiResponse<SearchSuggestion[]>).data).toEqual([])

    const res = await request(app).get('/api/search/suggestions?q=dram&limit=5').expect(200)
    const body = res.body as ApiResponse<SearchSuggestion[]>
    expect(body.ok).toBe(true)
    expect(body.data.length).toBeGreaterThan(0)
  })

  it('GET /api/genres uçları filtreleme, sıralama ve sayfalama ile çalışır', async () => {
    const listRes = await request(app).get('/api/genres').expect(200)
    const listBody = listRes.body as ApiResponse<Genre[]>
    expect(listBody.data.length).toBeGreaterThanOrEqual(15)

    const homeRes = await request(app).get('/api/genres?featured=true').expect(200)
    const homeBody = homeRes.body as ApiResponse<Genre[]>
    expect(homeBody.data.length).toBe(4)
    expect(homeBody.data.every((g) => g.featuredOnHome && Boolean(g.imageUrl))).toBe(true)

    const slug = listBody.data[0]!.slug
    const detailRes = await request(app).get(`/api/genres/${slug}`).expect(200)
    expect((detailRes.body as ApiResponse<Genre>).data.slug).toBe(slug)

    const filmsRes = await request(app)
      .get(`/api/genres/${slug}/films?page=1&pageSize=6&sort=year_desc`)
      .expect(200)
    const filmsBody = filmsRes.body as ApiResponse<PaginatedResponse<FilmSummary>>
    expect(filmsBody.data.items.length).toBeGreaterThan(0)

    await request(app).get('/api/genres/olmayan-tur').expect(404)
    await request(app).get('/api/genres/olmayan-tur/films').expect(404)
  })

  it('GET /api/studios uçları filtreleme, sıralama ve sayfalama ile çalışır', async () => {
    const listRes = await request(app).get('/api/studios').expect(200)
    const listBody = listRes.body as ApiResponse<Studio[]>
    expect(listBody.data.length).toBeGreaterThanOrEqual(10)

    const slug = listBody.data[0]!.slug
    const detailRes = await request(app).get(`/api/studios/${slug}`).expect(200)
    expect((detailRes.body as ApiResponse<Studio>).data.slug).toBe(slug)

    const filmsRes = await request(app)
      .get(`/api/studios/${slug}/films?page=1&pageSize=6&sort=title_asc`)
      .expect(200)
    const filmsBody = filmsRes.body as ApiResponse<PaginatedResponse<FilmSummary>>
    expect(filmsBody.data.items.length).toBeGreaterThan(0)

    await request(app).get('/api/studios/olmayan-studyo').expect(404)
    await request(app).get('/api/studios/olmayan-studyo/films').expect(404)
  })

  it('GET /api/curated uçları seçki detayını filmlerle döndürür', async () => {
    const listRes = await request(app).get('/api/curated').expect(200)
    const listBody = listRes.body as ApiResponse<CuratedCollection[]>
    expect(listBody.data.length).toBeGreaterThanOrEqual(6)

    const slug = listBody.data[0]!.slug
    const detailRes = await request(app).get(`/api/curated/${slug}`).expect(200)
    const detailBody = detailRes.body as ApiResponse<CuratedCollectionDetail>
    expect(detailBody.data.slug).toBe(slug)
    expect(detailBody.data.films.length).toBeGreaterThan(0)

    await request(app).get('/api/curated/olmayan-secki').expect(404)
  })

  it('GET /api/banners ve /api/faq uçları içerik döndürür', async () => {
    const bannerRes = await request(app).get('/api/banners?placement=hero').expect(200)
    const bannerBody = bannerRes.body as ApiResponse<Banner[]>
    expect(bannerBody.data.length).toBe(1)
    expect(bannerBody.data[0]!.photoCredit).toContain('Sunil Prajapati')

    const faqRes = await request(app).get('/api/faq').expect(200)
    const faqBody = faqRes.body as ApiResponse<FaqItem[]>
    expect(faqBody.data.length).toBeGreaterThanOrEqual(10)

    const filteredFaqRes = await request(app).get('/api/faq?category=Hesap').expect(200)
    const filteredFaqBody = filteredFaqRes.body as ApiResponse<FaqItem[]>
    expect(filteredFaqBody.data.length).toBeGreaterThan(0)
  })

  it('Bilinmeyen uç noktalar 404 JSON hatası döndürür', async () => {
    const res = await request(app).get('/api/bilinmeyen-uc').expect(404)
    const body = res.body as ApiErrorResponse
    expect(body.ok).toBe(false)
    expect(body.error.code).toBe('NOT_FOUND')
  })
})
