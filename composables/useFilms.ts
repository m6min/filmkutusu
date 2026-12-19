import type {
  Banner,
  CatalogFiltersMeta,
  CuratedCollection,
  CuratedCollectionDetail,
  FaqItem,
  Film,
  FilmQueryParams,
  FilmSummary,
  Genre,
  PaginatedResponse,
  SearchSuggestion,
  Studio,
} from '~/types'
import { useApiClient, type ApiQueryParams } from './useApiClient'

function toQueryParams(params?: FilmQueryParams): ApiQueryParams {
  if (!params) {
    return {}
  }
  return {
    q: params.q,
    genre: params.genre,
    studio: params.studio,
    year: params.year,
    featured: params.featured,
    trending: params.trending,
    sort: params.sort,
    page: params.page,
    pageSize: params.pageSize,
  }
}

export function useFilms() {
  const { apiGet } = useApiClient()

  function getFilms(params?: FilmQueryParams): Promise<PaginatedResponse<FilmSummary>> {
    return apiGet<PaginatedResponse<FilmSummary>>('/films', toQueryParams(params))
  }

  function getFeaturedFilms(limit = 8): Promise<FilmSummary[]> {
    return apiGet<FilmSummary[]>('/films/featured', { limit })
  }

  function getTrendingFilms(limit = 8): Promise<FilmSummary[]> {
    return apiGet<FilmSummary[]>('/films/trending', { limit })
  }

  function getFiltersMeta(): Promise<CatalogFiltersMeta> {
    return apiGet<CatalogFiltersMeta>('/films/filters')
  }

  function getFilmById(id: string): Promise<Film> {
    return apiGet<Film>(`/films/${encodeURIComponent(id)}`)
  }

  function getSimilarFilms(id: string, limit = 6): Promise<FilmSummary[]> {
    return apiGet<FilmSummary[]>(`/films/${encodeURIComponent(id)}/similar`, { limit })
  }

  function searchSuggestions(q: string, limit = 6): Promise<SearchSuggestion[]> {
    return apiGet<SearchSuggestion[]>('/search/suggestions', { q, limit })
  }

  function getGenres(): Promise<Genre[]> {
    return apiGet<Genre[]>('/genres')
  }

  function getGenreBySlug(slug: string): Promise<Genre> {
    return apiGet<Genre>(`/genres/${encodeURIComponent(slug)}`)
  }

  function getGenreFilms(
    slug: string,
    params?: Omit<FilmQueryParams, 'genre'>,
  ): Promise<PaginatedResponse<FilmSummary>> {
    return apiGet<PaginatedResponse<FilmSummary>>(
      `/genres/${encodeURIComponent(slug)}/films`,
      toQueryParams(params),
    )
  }

  function getStudios(): Promise<Studio[]> {
    return apiGet<Studio[]>('/studios')
  }

  function getStudioBySlug(slug: string): Promise<Studio> {
    return apiGet<Studio>(`/studios/${encodeURIComponent(slug)}`)
  }

  function getStudioFilms(
    slug: string,
    params?: Omit<FilmQueryParams, 'studio'>,
  ): Promise<PaginatedResponse<FilmSummary>> {
    return apiGet<PaginatedResponse<FilmSummary>>(
      `/studios/${encodeURIComponent(slug)}/films`,
      toQueryParams(params),
    )
  }

  function getCuratedCollections(): Promise<CuratedCollection[]> {
    return apiGet<CuratedCollection[]>('/curated')
  }

  function getCuratedBySlug(slug: string): Promise<CuratedCollectionDetail> {
    return apiGet<CuratedCollectionDetail>(`/curated/${encodeURIComponent(slug)}`)
  }

  function getBanners(): Promise<Banner[]> {
    return apiGet<Banner[]>('/banners')
  }

  function getFaqItems(): Promise<FaqItem[]> {
    return apiGet<FaqItem[]>('/faq')
  }

  return {
    getFilms,
    getFeaturedFilms,
    getTrendingFilms,
    getFiltersMeta,
    getFilmById,
    getSimilarFilms,
    searchSuggestions,
    getGenres,
    getGenreBySlug,
    getGenreFilms,
    getStudios,
    getStudioBySlug,
    getStudioFilms,
    getCuratedCollections,
    getCuratedBySlug,
    getBanners,
    getFaqItems,
  }
}
