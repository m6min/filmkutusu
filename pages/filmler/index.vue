<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import AppChip from '~/components/atoms/AppChip.vue'
import AppHeading from '~/components/atoms/AppHeading.vue'
import PaginationBar from '~/components/molecules/PaginationBar.vue'
import SearchBar from '~/components/molecules/SearchBar.vue'
import FilmGrid from '~/components/organisms/FilmGrid.vue'
import FilterSidebar, { type FilterSidebarState } from '~/components/organisms/FilterSidebar.vue'
import { useFilms } from '~/composables/useFilms'
import { useLibrary } from '~/composables/useLibrary'
import { useUiStore } from '~/stores/ui'
import type { FilmSortOption, FilmSummary } from '~/types'

const VALID_SORTS: FilmSortOption[] = [
  'popular',
  'rating_desc',
  'year_desc',
  'year_asc',
  'title_asc',
]
const PAGE_SIZE = 16

const route = useRoute()
const router = useRouter()
const filmsApi = useFilms()
const library = useLibrary()
const uiStore = useUiStore()

useSeoMeta({
  title: 'Filmler — filmkutusu',
  description:
    'Tür, stüdyo, yıl ve puana göre filtreleyerek filmkutusu kataloğundaki tüm filmleri keşfet.',
  ogTitle: 'Filmler — filmkutusu',
  ogDescription:
    'Tür, stüdyo, yıl ve puana göre filtreleyerek filmkutusu kataloğundaki tüm filmleri keşfet.',
  ogType: 'website',
})

function readStringQuery(value: unknown): string {
  if (Array.isArray(value)) return typeof value[0] === 'string' ? value[0] : ''
  return typeof value === 'string' ? value : ''
}

function readSortQuery(value: unknown): FilmSortOption {
  const raw = readStringQuery(value) as FilmSortOption
  return VALID_SORTS.includes(raw) ? raw : 'popular'
}

function readPageQuery(value: unknown): number {
  const parsed = Number.parseInt(readStringQuery(value), 10)
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 1
}

const searchInput = ref(readStringQuery(route.query.q))

const currentQuery = computed(() => ({
  q: readStringQuery(route.query.q).trim(),
  genre: readStringQuery(route.query.genre).trim(),
  studio: readStringQuery(route.query.studio).trim(),
  year: readStringQuery(route.query.year).trim(),
  sort: readSortQuery(route.query.sort),
  page: readPageQuery(route.query.page),
}))

watch(
  () => route.query.q,
  (nextQ) => {
    searchInput.value = readStringQuery(nextQ)
  },
)

const filterState = computed<FilterSidebarState>({
  get: () => ({
    genre: currentQuery.value.genre,
    studio: currentQuery.value.studio,
    year: currentQuery.value.year,
    sort: currentQuery.value.sort,
  }),
  set: (next) => {
    void updateQuery({
      genre: next.genre || undefined,
      studio: next.studio || undefined,
      year: next.year || undefined,
      sort: next.sort !== 'popular' ? next.sort : undefined,
      page: undefined,
    })
  },
})

const { data: filtersMeta } = await useAsyncData('catalog-filters-meta', () =>
  filmsApi.getFiltersMeta(),
)

const {
  data: filmsResponse,
  pending,
  error,
  refresh,
} = await useAsyncData(
  () => `films-catalog-${JSON.stringify(currentQuery.value)}`,
  () => {
    const yearNumber = Number.parseInt(currentQuery.value.year, 10)
    return filmsApi.getFilms({
      q: currentQuery.value.q || undefined,
      genre: currentQuery.value.genre || undefined,
      studio: currentQuery.value.studio || undefined,
      year: Number.isFinite(yearNumber) && yearNumber > 0 ? yearNumber : undefined,
      sort: currentQuery.value.sort,
      page: currentQuery.value.page,
      pageSize: PAGE_SIZE,
    })
  },
  {
    watch: [currentQuery],
  },
)

const films = computed<FilmSummary[]>(() => filmsResponse.value?.items ?? [])
const totalResults = computed<number>(() => filmsResponse.value?.pagination.totalItems ?? 0)
const totalPages = computed<number>(() => filmsResponse.value?.pagination.totalPages ?? 1)
const hasPrev = computed<boolean>(() => filmsResponse.value?.pagination.hasPrev ?? false)
const hasNext = computed<boolean>(() => filmsResponse.value?.pagination.hasNext ?? false)
const errorMessage = computed<string | null>(() => {
  if (!error.value) return null
  return error.value.message || 'Film kataloğu yüklenirken bir hata oluştu.'
})

const watchlistIds = computed<string[]>(() =>
  library.watchlist.value.map((item) => item.filmId),
)

const activeChips = computed<Array<{ key: 'q' | 'genre' | 'studio' | 'year'; label: string }>>(() => {
  const chips: Array<{ key: 'q' | 'genre' | 'studio' | 'year'; label: string }> = []
  if (currentQuery.value.q) {
    chips.push({ key: 'q', label: `Arama: ${currentQuery.value.q}` })
  }
  if (currentQuery.value.genre) {
    const found = filtersMeta.value?.genres.find((g) => g.slug === currentQuery.value.genre)
    chips.push({ key: 'genre', label: `Tür: ${found?.name ?? currentQuery.value.genre}` })
  }
  if (currentQuery.value.studio) {
    const found = filtersMeta.value?.studios.find((s) => s.slug === currentQuery.value.studio)
    chips.push({ key: 'studio', label: `Stüdyo: ${found?.name ?? currentQuery.value.studio}` })
  }
  if (currentQuery.value.year) {
    chips.push({ key: 'year', label: `Yıl: ${currentQuery.value.year}` })
  }
  return chips
})

async function updateQuery(patch: Record<string, string | number | undefined>): Promise<void> {
  const nextQuery: Record<string, string> = {}
  const merged: Record<string, string | number | undefined> = {
    q: currentQuery.value.q || undefined,
    genre: currentQuery.value.genre || undefined,
    studio: currentQuery.value.studio || undefined,
    year: currentQuery.value.year || undefined,
    sort: currentQuery.value.sort !== 'popular' ? currentQuery.value.sort : undefined,
    page: currentQuery.value.page > 1 ? currentQuery.value.page : undefined,
    ...patch,
  }

  for (const [key, value] of Object.entries(merged)) {
    if (value !== undefined && String(value).trim() !== '') {
      nextQuery[key] = String(value)
    }
  }

  await router.replace({ path: '/filmler', query: nextQuery })
}

function handleSearchSubmit(value: string): void {
  void updateQuery({ q: value.trim() || undefined, page: undefined })
}

function handleSearchClear(): void {
  searchInput.value = ''
  void updateQuery({ q: undefined, page: undefined })
}

function handleResetFilters(): void {
  searchInput.value = ''
  void router.replace({ path: '/filmler' })
}

function handleRemoveChip(key: 'q' | 'genre' | 'studio' | 'year'): void {
  if (key === 'q') searchInput.value = ''
  void updateQuery({ [key]: undefined, page: undefined })
}

function handlePageChange(nextPage: number): void {
  void updateQuery({ page: nextPage > 1 ? nextPage : undefined })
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
  <div class="shell catalog-page">
    <header class="catalog-page__header">
      <div class="catalog-page__title-group">
        <AppHeading :level="1" visual-size="xl" eyebrow="Katalog">
          Tüm filmler
        </AppHeading>
        <p class="catalog-page__subtitle">
          Tür, stüdyo, yıl ve sıralama seçenekleriyle bir sonraki filmini bul.
        </p>
      </div>

      <SearchBar
        v-model="searchInput"
        class="catalog-page__search"
        placeholder="Film veya yönetmen ara..."
        @submit="handleSearchSubmit"
        @clear="handleSearchClear"
      />
    </header>

    <div class="catalog-page__layout">
      <FilterSidebar
        v-model="filterState"
        :filters-meta="filtersMeta ?? null"
        :total-results="pending ? null : totalResults"
        @reset="handleResetFilters"
      />

      <section class="catalog-page__results" aria-label="Film listesi">
        <div
          v-if="(!pending && !errorMessage) || activeChips.length > 0"
          class="catalog-page__toolbar"
        >
          <p v-if="!pending && !errorMessage" class="catalog-page__count">
            <strong>{{ totalResults }}</strong> film bulundu
            <span v-if="totalPages > 1"> · Sayfa {{ currentQuery.page }} / {{ totalPages }}</span>
          </p>

          <div v-if="activeChips.length > 0" class="catalog-page__chips" aria-label="Aktif filtreler">
            <AppChip
              v-for="chip in activeChips"
              :key="chip.key"
              :label="chip.label"
              active
              removable
              @remove="handleRemoveChip(chip.key)"
            />
            <button
              type="button"
              class="catalog-page__clear-all"
              @click="handleResetFilters"
            >
              Tümünü temizle
            </button>
          </div>
        </div>

        <FilmGrid
          :films="films"
          :loading="pending"
          :error="errorMessage"
          :skeleton-count="8"
          show-actions
          show-genre
          :watchlist-ids="watchlistIds"
          empty-title="Filtrelerine uygun film bulunamadı"
          empty-description="Farklı bir arama terimi deneyebilir veya filtreleri temizleyebilirsin."
          empty-action-label="Filtreleri temizle"
          @retry="refresh"
          @quick-view="handleQuickView"
          @watchlist="handleToggleWatchlist"
          @empty-action="handleResetFilters"
        />

        <PaginationBar
          v-if="!pending && !errorMessage && totalPages > 1"
          :page="currentQuery.page"
          :total-pages="totalPages"
          :has-prev="hasPrev"
          :has-next="hasNext"
          class="catalog-page__pagination"
          @change="handlePageChange"
        />
      </section>
    </div>
  </div>
</template>

<style scoped>
.catalog-page {
  display: flex;
  flex-direction: column;
  gap: 24px;
  padding-block: 40px 56px;
}

.catalog-page__header {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 20px;
  padding-bottom: 20px;
  border-bottom: 1px solid var(--line-subtle);
}

.catalog-page__title-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
  max-width: 600px;
}

.catalog-page__subtitle {
  margin: 0;
  color: var(--muted);
  font-size: 15px;
  line-height: 1.6;
}

.catalog-page__search {
  width: min(100%, 420px);
}

.catalog-page__toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px 16px;
  padding-bottom: 14px;
  border-bottom: 1px solid var(--line-subtle);
}

.catalog-page__chips {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.catalog-page__clear-all {
  display: inline-flex;
  align-items: center;
  min-height: var(--touch-secondary);
  padding: 0 12px;
  border: 0;
  border-radius: var(--radius-sm);
  background: transparent;
  color: var(--accent-soft);
  font-size: 13px;
  font-weight: 500;
  transition: background-color var(--motion-fast), color var(--motion-fast);
}

.catalog-page__clear-all:hover {
  background: var(--surface-raised);
  color: var(--pearl);
}

.catalog-page__clear-all:focus-visible {
  outline: 2px solid var(--focus-ring);
  outline-offset: 2px;
}

.catalog-page__layout {
  display: grid;
  grid-template-columns: 272px minmax(0, 1fr);
  gap: 28px;
  align-items: start;
}

.catalog-page__results {
  display: flex;
  flex-direction: column;
  gap: 20px;
  min-width: 0;
}

.catalog-page__count {
  margin: 0;
  color: var(--muted);
  font-size: 14px;
}

.catalog-page__count strong {
  color: var(--pearl);
  font-weight: 600;
}

.catalog-page__pagination {
  margin-top: 12px;
}

@media (max-width: 900px) {
  .catalog-page {
    padding-block: 28px 36px;
  }

  .catalog-page__layout {
    grid-template-columns: 1fr;
    gap: 20px;
  }

  .catalog-page__search {
    width: 100%;
  }
}

@media (prefers-reduced-motion: reduce) {
  .catalog-page__clear-all {
    transition: none;
  }
}
</style>
