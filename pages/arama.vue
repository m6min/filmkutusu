<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import AppChip from '~/components/atoms/AppChip.vue'
import AppHeading from '~/components/atoms/AppHeading.vue'
import AppIcon from '~/components/atoms/AppIcon.vue'
import AppTag from '~/components/atoms/AppTag.vue'
import EmptyState from '~/components/molecules/EmptyState.vue'
import PaginationBar from '~/components/molecules/PaginationBar.vue'
import SearchBar from '~/components/molecules/SearchBar.vue'
import FilmGrid from '~/components/organisms/FilmGrid.vue'
import { useDebounce } from '~/composables/useDebounce'
import { useFilms } from '~/composables/useFilms'
import { useLibrary } from '~/composables/useLibrary'
import { useUiStore } from '~/stores/ui'
import type { FilmSummary, SearchSuggestion } from '~/types'

const PAGE_SIZE = 16
const QUICK_PICKS = ['Bilim kurgu', 'Gerilim', 'Dram', 'Animasyon', 'Klasik', 'Belgesel']

const route = useRoute()
const router = useRouter()
const filmsApi = useFilms()
const library = useLibrary()
const uiStore = useUiStore()

useSeoMeta({
  title: 'Arama — filmkutusu',
  description: 'Film, yönetmen, tür veya stüdyo arayarak filmkutusu arşivinde hızlıca keşfe çık.',
  ogTitle: 'Arama — filmkutusu',
  ogDescription: 'Film, yönetmen, tür veya stüdyo arayarak filmkutusu arşivinde hızlıca keşfe çık.',
  ogType: 'website',
})

function readQuery(value: unknown): string {
  if (Array.isArray(value)) return typeof value[0] === 'string' ? value[0] : ''
  return typeof value === 'string' ? value : ''
}

function readPage(value: unknown): number {
  const parsed = Number.parseInt(readQuery(value), 10)
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 1
}

const searchInput = ref(readQuery(route.query.q))
const debouncedQuery = useDebounce(searchInput, 280)

const activeQuery = computed(() => readQuery(route.query.q).trim())
const currentPage = computed(() => readPage(route.query.page))

watch(
  () => route.query.q,
  (next) => {
    searchInput.value = readQuery(next)
  },
)

const suggestions = ref<SearchSuggestion[]>([])
const suggestionsLoading = ref(false)
let suggestionSeq = 0

watch(
  debouncedQuery,
  async (term) => {
    const trimmed = term.trim()
    if (!import.meta.client || trimmed.length < 2) {
      suggestions.value = []
      suggestionsLoading.value = false
      return
    }
    const seq = ++suggestionSeq
    suggestionsLoading.value = true
    try {
      const items = await filmsApi.searchSuggestions(trimmed, 6)
      if (seq === suggestionSeq) {
        suggestions.value = items
      }
    } catch {
      if (seq === suggestionSeq) {
        suggestions.value = []
      }
    } finally {
      if (seq === suggestionSeq) {
        suggestionsLoading.value = false
      }
    }
  },
)

const {
  data: resultsData,
  pending,
  error,
  refresh,
} = await useAsyncData(
  () => `search-results-${activeQuery.value}-${currentPage.value}`,
  () => {
    if (!activeQuery.value) {
      return Promise.resolve(null)
    }
    return filmsApi.getFilms({
      q: activeQuery.value,
      sort: 'popular',
      page: currentPage.value,
      pageSize: PAGE_SIZE,
    })
  },
  {
    watch: [activeQuery, currentPage],
  },
)

const films = computed<FilmSummary[]>(() => resultsData.value?.items ?? [])
const totalResults = computed(() => resultsData.value?.pagination.totalItems ?? 0)
const totalPages = computed(() => resultsData.value?.pagination.totalPages ?? 1)
const errorMessage = computed<string | null>(() => {
  if (!error.value) return null
  return error.value.message || 'Arama sonuçları yüklenirken bir hata oluştu.'
})

const watchlistIds = computed<string[]>(() =>
  library.watchlist.value.map((item) => item.filmId),
)

function suggestionRoute(item: SearchSuggestion): string {
  if (item.type === 'genre') return `/turler/${item.slugOrId}`
  if (item.type === 'studio') return `/studyolar/${item.slugOrId}`
  if (item.type === 'curated') return `/seckiler/${item.slugOrId}`
  return `/filmler/${item.slugOrId}`
}

function suggestionTypeLabel(type: SearchSuggestion['type']): string {
  if (type === 'genre') return 'Tür'
  if (type === 'studio') return 'Stüdyo'
  if (type === 'curated') return 'Seçki'
  return 'Film'
}

function handleSubmit(value: string): void {
  const trimmed = value.trim()
  suggestions.value = []
  void router.replace({
    path: '/arama',
    query: trimmed ? { q: trimmed } : undefined,
  })
}

function handleQuickPick(term: string): void {
  searchInput.value = term
  handleSubmit(term)
}

function handleClear(): void {
  searchInput.value = ''
  suggestions.value = []
  void router.replace({ path: '/arama' })
}

function handlePageChange(nextPage: number): void {
  void router.replace({
    path: '/arama',
    query: {
      q: activeQuery.value,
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
  <div class="shell search-page">
    <header class="search-page__hero">
      <AppHeading :level="1" visual-size="xl" eyebrow="Arşivde ara">
        Ne izlemek istersin?
      </AppHeading>
      <p class="search-page__subtitle">
        Film adı, yönetmen, tür veya stüdyo yazarak canlı önerilere ve sayfalı sonuçlara ulaş.
      </p>

      <div class="search-page__bar-wrap">
        <SearchBar
          v-model="searchInput"
          variant="hero"
          placeholder="Örn. Bilim kurgu, yönetmen veya film adı..."
          :loading="pending || suggestionsLoading"
          @submit="handleSubmit"
          @clear="handleClear"
        />

        <div v-if="suggestions.length > 0" class="search-suggestions" aria-label="Canlı öneriler">
          <p class="search-suggestions__label">Hızlı öneriler</p>
          <ul class="search-suggestions__list">
            <li v-for="item in suggestions" :key="`${item.type}-${item.id}`">
              <NuxtLink :to="suggestionRoute(item)" class="search-suggestions__item">
                <span class="search-suggestions__main">
                  <AppIcon name="search" :size="14" />
                  <span>{{ item.label }}</span>
                  <span v-if="item.sublabel" class="search-suggestions__sub">
                    {{ item.sublabel }}
                  </span>
                </span>
                <AppTag :label="suggestionTypeLabel(item.type)" variant="subtle" />
              </NuxtLink>
            </li>
          </ul>
        </div>
      </div>
      <div v-if="!activeQuery" class="search-page__quick-picks" aria-label="Popüler aramalar">
        <span class="search-page__quick-label">Hızlı keşfet:</span>
        <div class="search-page__quick-chips">
          <AppChip
            v-for="pick in QUICK_PICKS"
            :key="pick"
            :label="pick"
            @click="handleQuickPick(pick)"
          />
        </div>
      </div>
    </header>

    <section class="search-page__results" aria-label="Arama sonuçları">
      <EmptyState
        v-if="!activeQuery"
        icon="search"
        title="Aramaya başla"
        description="Yukarıdaki arama çubuğuna bir film, yönetmen, tür veya stüdyo adı yazabilirsin."
        action-label="Tüm filmlere göz at"
        action-to="/filmler"
      />

      <template v-else>
        <div class="search-page__meta">
          <h2 class="search-page__heading">
            “{{ activeQuery }}” için sonuçlar
          </h2>
          <p v-if="!pending && !errorMessage" class="search-page__count">
            {{ totalResults }} film bulundu
          </p>
        </div>

        <FilmGrid
          :films="films"
          :loading="pending"
          :error="errorMessage"
          :skeleton-count="8"
          show-actions
          show-genre
          :watchlist-ids="watchlistIds"
          empty-title="Sonuç bulunamadı"
          empty-description="Farklı bir anahtar kelime deneyebilir veya tüm filmlere göz atabilirsin."
          empty-action-label="Tüm filmleri gör"
          empty-action-to="/filmler"
          @retry="refresh"
          @quick-view="handleQuickView"
          @watchlist="handleToggleWatchlist"
        />

        <PaginationBar
          v-if="!pending && !errorMessage && totalPages > 1"
          :page="currentPage"
          :total-pages="totalPages"
          :has-prev="resultsData?.pagination.hasPrev ?? false"
          :has-next="resultsData?.pagination.hasNext ?? false"
          @change="handlePageChange"
        />
      </template>
    </section>
  </div>
</template>

<style scoped>
.search-page {
  display: flex;
  flex-direction: column;
  gap: 36px;
  padding-block: 44px 56px;
}

.search-page__hero {
  display: flex;
  flex-direction: column;
  gap: 16px;
  max-width: 780px;
}

.search-page__subtitle {
  margin: 0;
  color: var(--muted);
  font-size: 15px;
  line-height: 1.6;
}

.search-page__bar-wrap {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: 8px;
}

.search-suggestions {
  position: absolute;
  top: calc(100% + 8px);
  left: 0;
  right: 0;
  z-index: var(--z-dropdown);
  padding: 16px;
  border: 1px solid var(--line-hover);
  border-radius: var(--radius-lg);
  background: var(--glass-bg-strong);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  box-shadow: var(--shadow-float);
}

.search-page__quick-picks {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px 12px;
  margin-top: 4px;
}

.search-page__quick-label {
  color: var(--muted);
  font-size: 13px;
  font-weight: 500;
}

.search-page__quick-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.search-suggestions__label {
  margin: 0 0 10px;
  color: var(--muted);
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.search-suggestions__list {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.search-suggestions__item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  min-height: var(--touch-secondary);
  padding: 8px 12px;
  border-radius: var(--radius-md);
  color: var(--pearl);
  font-size: 14px;
}

.search-suggestions__item:hover {
  background: var(--surface-raised);
}

.search-suggestions__main {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
}

.search-suggestions__sub {
  color: var(--muted);
  font-size: 12px;
}

.search-page__results {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.search-page__meta {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
}

.search-page__heading {
  margin: 0;
  font-size: clamp(22px, 2.6vw, 28px);
}

.search-page__count {
  margin: 0;
  color: var(--muted);
  font-size: 14px;
}

@media (max-width: 680px) {
  .search-page {
    padding-block: 28px 36px;
    gap: 28px;
  }
}
</style>
