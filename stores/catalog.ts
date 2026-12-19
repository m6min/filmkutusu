import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type {
  Banner,
  CatalogFiltersMeta,
  CuratedCollection,
  FaqItem,
  FilmSummary,
  Genre,
  Studio,
} from '~/types'

export const useCatalogStore = defineStore('catalog', () => {
  const featuredFilms = ref<FilmSummary[]>([])
  const trendingFilms = ref<FilmSummary[]>([])
  const genres = ref<Genre[]>([])
  const studios = ref<Studio[]>([])
  const curated = ref<CuratedCollection[]>([])
  const banners = ref<Banner[]>([])
  const faqItems = ref<FaqItem[]>([])
  const filtersMeta = ref<CatalogFiltersMeta | null>(null)

  const loading = ref(false)
  const error = ref<string | null>(null)
  const initialized = ref(false)

  const homeGenres = computed(() => {
    const picked = genres.value.filter((genre) => genre.featuredOnHome)
    return picked.length >= 4 ? picked.slice(0, 4) : genres.value.slice(0, 4)
  })

  const heroBanner = computed(
    () => banners.value.find((item) => item.placement === 'hero') ?? null,
  )

  const discoveryBanner = computed(
    () => banners.value.find((item) => item.placement === 'discovery') ?? null,
  )

  const joinBanner = computed(
    () => banners.value.find((item) => item.placement === 'join') ?? null,
  )

  function getGenreBySlug(slug: string): Genre | undefined {
    return genres.value.find((item) => item.slug === slug)
  }

  function getStudioBySlug(slug: string): Studio | undefined {
    return studios.value.find((item) => item.slug === slug)
  }

  function getCuratedBySlug(slug: string): CuratedCollection | undefined {
    return curated.value.find((item) => item.slug === slug)
  }

  function setFeaturedFilms(items: FilmSummary[]): void {
    featuredFilms.value = items
  }

  function setTrendingFilms(items: FilmSummary[]): void {
    trendingFilms.value = items
  }

  function setGenres(items: Genre[]): void {
    genres.value = items
  }

  function setStudios(items: Studio[]): void {
    studios.value = items
  }

  function setCurated(items: CuratedCollection[]): void {
    curated.value = items
  }

  function setBanners(items: Banner[]): void {
    banners.value = items
  }

  function setFaqItems(items: FaqItem[]): void {
    faqItems.value = items
  }

  function setFiltersMeta(meta: CatalogFiltersMeta | null): void {
    filtersMeta.value = meta
  }

  async function ensureBaseCatalog(force = false): Promise<void> {
    if (initialized.value && !force) {
      return
    }
    const { apiGet } = useApiClient()
    loading.value = true
    error.value = null

    try {
      const [genreList, studioList, curatedList, bannerList] = await Promise.all([
        apiGet<Genre[]>('/genres'),
        apiGet<Studio[]>('/studios'),
        apiGet<CuratedCollection[]>('/curated'),
        apiGet<Banner[]>('/banners'),
      ])
      genres.value = genreList
      studios.value = studioList
      curated.value = curatedList
      banners.value = bannerList
      initialized.value = true
    } catch (err) {
      error.value =
        err instanceof Error ? err.message : 'Katalog bilgileri yüklenirken bir hata oluştu.'
    } finally {
      loading.value = false
    }
  }

  async function fetchFiltersMeta(force = false): Promise<CatalogFiltersMeta | null> {
    if (filtersMeta.value && !force) {
      return filtersMeta.value
    }
    const { apiGet } = useApiClient()
    try {
      const meta = await apiGet<CatalogFiltersMeta>('/films/filters')
      filtersMeta.value = meta
      return meta
    } catch {
      return null
    }
  }

  async function fetchFaqItems(force = false): Promise<FaqItem[]> {
    if (faqItems.value.length > 0 && !force) {
      return faqItems.value
    }
    const { apiGet } = useApiClient()
    try {
      const items = await apiGet<FaqItem[]>('/faq')
      faqItems.value = items
      return items
    } catch {
      return []
    }
  }

  return {
    featuredFilms,
    trendingFilms,
    genres,
    studios,
    curated,
    banners,
    faqItems,
    filtersMeta,
    loading,
    error,
    initialized,
    homeGenres,
    heroBanner,
    discoveryBanner,
    joinBanner,
    getGenreBySlug,
    getStudioBySlug,
    getCuratedBySlug,
    setFeaturedFilms,
    setTrendingFilms,
    setGenres,
    setStudios,
    setCurated,
    setBanners,
    setFaqItems,
    setFiltersMeta,
    ensureBaseCatalog,
    fetchFiltersMeta,
    fetchFaqItems,
  }
})
