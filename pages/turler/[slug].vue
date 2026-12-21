<script setup lang="ts">
import { computed } from 'vue'
import AppAlert from '~/components/atoms/AppAlert.vue'
import AppButton from '~/components/atoms/AppButton.vue'
import AppChip from '~/components/atoms/AppChip.vue'
import AppHeading from '~/components/atoms/AppHeading.vue'
import BreadcrumbNav from '~/components/molecules/BreadcrumbNav.vue'
import PaginationBar from '~/components/molecules/PaginationBar.vue'
import FilmGrid from '~/components/organisms/FilmGrid.vue'
import { useFilms } from '~/composables/useFilms'
import { useLibrary } from '~/composables/useLibrary'
import { useUiStore } from '~/stores/ui'
import type { BreadcrumbItem, FilmSortOption, FilmSummary } from '~/types'

const PAGE_SIZE = 16
const SORT_OPTIONS: Array<{ value: FilmSortOption; label: string }> = [
  { value: 'popular', label: 'Popülerlik' },
  { value: 'rating_desc', label: 'En yüksek puan' },
  { value: 'year_desc', label: 'En yeni' },
  { value: 'year_asc', label: 'En eski' },
  { value: 'title_asc', label: 'Ada göre (A-Z)' },
]
const VALID_SORTS: FilmSortOption[] = SORT_OPTIONS.map((item) => item.value)

const route = useRoute()
const router = useRouter()
const filmsApi = useFilms()
const library = useLibrary()
const uiStore = useUiStore()

const slug = computed(() => {
  const raw = route.params.slug
  return Array.isArray(raw) ? raw[0] ?? '' : raw ?? ''
})

function readStringQuery(value: unknown): string {
  if (Array.isArray(value)) return typeof value[0] === 'string' ? value[0] : ''
  return typeof value === 'string' ? value : ''
}

const currentSort = computed<FilmSortOption>(() => {
  const raw = readStringQuery(route.query.sort) as FilmSortOption
  return VALID_SORTS.includes(raw) ? raw : 'popular'
})

const currentPage = computed<number>(() => {
  const parsed = Number.parseInt(readStringQuery(route.query.page), 10)
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 1
})

function extractStatusCode(err: unknown): number {
  if (typeof err === 'object' && err !== null) {
    if ('statusCode' in err) return Number((err as { statusCode?: unknown }).statusCode)
    if ('response' in err) return Number((err as { response?: { status?: unknown } }).response?.status)
  }
  return 500
}

const {
  data: genreData,
  pending,
  error,
  refresh,
} = await useAsyncData(
  () => `genre-page-${slug.value}-${currentSort.value}-${currentPage.value}`,
  async () => {
    try {
      const [genre, films] = await Promise.all([
        filmsApi.getGenreBySlug(slug.value),
        filmsApi.getGenreFilms(slug.value, {
          sort: currentSort.value,
          page: currentPage.value,
          pageSize: PAGE_SIZE,
        }),
      ])
      return { genre, films }
    } catch (err: unknown) {
      if (extractStatusCode(err) === 404) {
        throw createError({
          statusCode: 404,
          statusMessage: 'Aradığınız tür bulunamadı.',
          fatal: false,
        })
      }
      throw err
    }
  },
  {
    watch: [slug, currentSort, currentPage],
  },
)

if (error.value?.statusCode === 404) {
  throw createError({
    statusCode: 404,
    statusMessage: 'Aradığınız tür bulunamadı.',
    fatal: false,
  })
}

const genre = computed(() => genreData.value?.genre ?? null)
const filmsResponse = computed(() => genreData.value?.films ?? null)
const films = computed<FilmSummary[]>(() => filmsResponse.value?.items ?? [])
const totalResults = computed(() => filmsResponse.value?.pagination.totalItems ?? genre.value?.filmCount ?? 0)
const totalPages = computed(() => filmsResponse.value?.pagination.totalPages ?? 1)
const errorMessage = computed<string | null>(() => {
  if (!error.value || error.value.statusCode === 404) return null
  return error.value.message || 'Tür sayfası yüklenirken bir hata oluştu.'
})

useSeoMeta({
  title: () => (genre.value ? `${genre.value.name} filmleri — filmkutusu` : 'Tür — filmkutusu'),
  description: () =>
    genre.value?.description || 'Seçili türdeki en iyi filmleri keşfet ve filtrele.',
  ogTitle: () => (genre.value ? `${genre.value.name} filmleri — filmkutusu` : 'Tür — filmkutusu'),
  ogDescription: () =>
    genre.value?.description || 'Seçili türdeki en iyi filmleri keşfet ve filtrele.',
  ogType: 'website',
})

const breadcrumbs = computed<BreadcrumbItem[]>(() => [
  { label: 'Ana sayfa', to: '/' },
  { label: 'Filmler', to: '/filmler' },
  { label: genre.value?.name ?? 'Tür' },
])

const watchlistIds = computed<string[]>(() =>
  library.watchlist.value.map((item) => item.filmId),
)

const genreBackdropStyle = computed(() => {
  if (genre.value?.imageUrl) {
    return { backgroundImage: `url('${genre.value.imageUrl}')` }
  }
  return undefined
})

function setSort(sort: FilmSortOption): void {
  void router.replace({
    path: `/turler/${slug.value}`,
    query: sort !== 'popular' ? { sort } : undefined,
  })
}

function handlePageChange(nextPage: number): void {
  void router.replace({
    path: `/turler/${slug.value}`,
    query: {
      ...(currentSort.value !== 'popular' ? { sort: currentSort.value } : {}),
      ...(nextPage > 1 ? { page: String(nextPage) } : {}),
    },
  })
  if (import.meta.client) {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
}

function handleQuickView(film: FilmSummary): void {
  uiStore.openModal('quick-view', { filmId: film.id })
}

async function handleToggleWatchlist(film: FilmSummary): Promise<void> {
  await library.toggleWatchlist(film)
}
</script>

<template>
  <div class="shell taxonomy-page">
    <BreadcrumbNav :items="breadcrumbs" />

    <div v-if="errorMessage" class="taxonomy-page__error">
      <AppAlert tone="error" title="Tür yüklenemedi" :message="errorMessage" />
      <AppButton variant="secondary" @click="refresh">Tekrar dene</AppButton>
    </div>

    <template v-else>
      <header class="taxonomy-page__header" :style="{ '--accent-stripe': genre?.accentColor || 'var(--accent)' }">
        <div
          v-if="genreBackdropStyle"
          class="taxonomy-page__backdrop"
          :style="genreBackdropStyle"
          aria-hidden="true"
        />
        <div class="taxonomy-page__scrim" aria-hidden="true" />
        <div class="taxonomy-page__info">
          <AppHeading :level="1" visual-size="xl" eyebrow="Tür">
            {{ genre?.name ?? 'Yükleniyor...' }}
          </AppHeading>
          <p v-if="genre?.description" class="taxonomy-page__description">
            {{ genre.description }}
          </p>
        </div>
        <span class="taxonomy-page__count">{{ totalResults }} film</span>
      </header>

      <div class="taxonomy-page__sorts" role="group" aria-label="Sıralama seçenekleri">
        <AppChip
          v-for="option in SORT_OPTIONS"
          :key="option.value"
          :label="option.label"
          :active="currentSort === option.value"
          @click="setSort(option.value)"
        />
      </div>

      <FilmGrid
        :films="films"
        :loading="pending"
        :error="errorMessage"
        :skeleton-count="8"
        show-actions
        :watchlist-ids="watchlistIds"
        empty-title="Bu türde henüz film yok"
        empty-description="Diğer türlere veya tüm filmlere göz atabilirsin."
        empty-action-label="Tüm filmleri gör"
        empty-action-to="/filmler"
        @retry="refresh"
        @quick-view="handleQuickView"
        @watchlist="handleToggleWatchlist"
      />

      <PaginationBar
        v-if="!pending && totalPages > 1"
        :page="currentPage"
        :total-pages="totalPages"
        :has-prev="filmsResponse?.pagination.hasPrev ?? false"
        :has-next="filmsResponse?.pagination.hasNext ?? false"
        @change="handlePageChange"
      />
    </template>
  </div>
</template>

<style scoped>
.taxonomy-page {
  display: flex;
  flex-direction: column;
  gap: 24px;
  padding-block: 36px 56px;
}

.taxonomy-page__header {
  position: relative;
  overflow: hidden;
  isolation: isolate;
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  padding: 32px 28px;
  border: 1px solid var(--line-subtle);
  border-left: 4px solid var(--accent-stripe, var(--accent));
  border-radius: var(--radius-xl);
  background: var(--surface);
  box-shadow: var(--shadow-card);
}

.taxonomy-page__backdrop {
  position: absolute;
  inset: 0;
  background-position: center;
  background-size: cover;
  opacity: 0.34;
  z-index: -2;
}

.taxonomy-page__scrim {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(ellipse 65% 110% at 88% 18%, color-mix(in srgb, var(--accent-stripe, var(--accent)) 22%, transparent), transparent 65%),
    linear-gradient(90deg, rgba(18, 17, 16, 0.96) 0%, rgba(18, 17, 16, 0.84) 55%, rgba(18, 17, 16, 0.56) 100%);
  z-index: -1;
}

.taxonomy-page__info {
  display: flex;
  flex-direction: column;
  gap: 10px;
  max-width: 720px;
}

.taxonomy-page__description {
  margin: 0;
  color: var(--muted);
  font-size: 15px;
  line-height: 1.65;
}

.taxonomy-page__count {
  display: inline-flex;
  align-items: center;
  padding: 7px 14px;
  border: 1px solid var(--line-subtle);
  border-radius: var(--radius-pill);
  background: var(--glass-dark);
  color: var(--pearl);
  font-size: 13px;
  font-weight: 600;
  white-space: nowrap;
}

.taxonomy-page__sorts {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.taxonomy-page__error {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 14px;
}

@media (max-width: 600px) {
  .taxonomy-page {
    padding-block: 28px 36px;
  }

  .taxonomy-page__header {
    padding: 22px 20px;
  }
}
</style>
