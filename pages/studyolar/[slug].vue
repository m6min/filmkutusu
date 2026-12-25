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
  data: studioData,
  pending,
  error,
  refresh,
} = await useAsyncData(
  () => `studio-page-${slug.value}-${currentSort.value}-${currentPage.value}`,
  async () => {
    try {
      const [studio, films] = await Promise.all([
        filmsApi.getStudioBySlug(slug.value),
        filmsApi.getStudioFilms(slug.value, {
          sort: currentSort.value,
          page: currentPage.value,
          pageSize: PAGE_SIZE,
        }),
      ])
      return { studio, films }
    } catch (err: unknown) {
      if (extractStatusCode(err) === 404) {
        throw createError({
          statusCode: 404,
          statusMessage: 'Aradığınız stüdyo bulunamadı.',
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
    statusMessage: 'Aradığınız stüdyo bulunamadı.',
    fatal: false,
  })
}

const studio = computed(() => studioData.value?.studio ?? null)
const filmsResponse = computed(() => studioData.value?.films ?? null)
const films = computed<FilmSummary[]>(() => filmsResponse.value?.items ?? [])
const totalResults = computed(() => filmsResponse.value?.pagination.totalItems ?? studio.value?.filmCount ?? 0)
const totalPages = computed(() => filmsResponse.value?.pagination.totalPages ?? 1)
const errorMessage = computed<string | null>(() => {
  if (!error.value || error.value.statusCode === 404) return null
  return error.value.message || 'Stüdyo sayfası yüklenirken bir hata oluştu.'
})

useSeoMeta({
  title: () => (studio.value ? `${studio.value.name} filmleri — filmkutusu` : 'Stüdyo — filmkutusu'),
  description: () =>
    studio.value?.description || 'Seçili stüdyonun filmografisini keşfet ve filtrele.',
  ogTitle: () => (studio.value ? `${studio.value.name} filmleri — filmkutusu` : 'Stüdyo — filmkutusu'),
  ogDescription: () =>
    studio.value?.description || 'Seçili stüdyonun filmografisini keşfet ve filtrele.',
  ogType: 'website',
})

const breadcrumbs = computed<BreadcrumbItem[]>(() => [
  { label: 'Ana sayfa', to: '/' },
  { label: 'Filmler', to: '/filmler' },
  { label: studio.value?.name ?? 'Stüdyo' },
])

const watchlistIds = computed<string[]>(() =>
  library.watchlist.value.map((item) => item.filmId),
)

const studioMonogram = computed<string>(() => {
  const name = studio.value?.name?.trim()
  if (!name) return ''
  const parts = name.split(/\s+/).filter(Boolean)
  if (parts.length >= 2) {
    return `${parts[0]?.charAt(0) ?? ''}${parts[1]?.charAt(0) ?? ''}`.toLocaleUpperCase('tr-TR')
  }
  return name.slice(0, 2).toLocaleUpperCase('tr-TR')
})

function setSort(sort: FilmSortOption): void {
  void router.replace({
    path: `/studyolar/${slug.value}`,
    query: sort !== 'popular' ? { sort } : undefined,
  })
}

function handlePageChange(nextPage: number): void {
  void router.replace({
    path: `/studyolar/${slug.value}`,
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
  <div class="shell studio-page">
    <BreadcrumbNav :items="breadcrumbs" />

    <div v-if="errorMessage" class="studio-page__error">
      <AppAlert tone="error" title="Stüdyo yüklenemedi" :message="errorMessage" />
      <AppButton variant="secondary" @click="refresh">Tekrar dene</AppButton>
    </div>

    <template v-else>
      <header class="studio-page__header">
        <div v-if="studioMonogram" class="studio-page__monogram" aria-hidden="true">
          {{ studioMonogram }}
        </div>
        <div class="studio-page__info">
          <AppHeading :level="1" visual-size="xl" eyebrow="Stüdyo">
            {{ studio?.name ?? 'Yükleniyor...' }}
          </AppHeading>
          <div v-if="studio" class="studio-page__meta">
            <span v-if="studio.country" class="studio-page__meta-item">{{ studio.country }}</span>
            <span v-if="studio.country && studio.foundedYear" class="studio-page__meta-dot" aria-hidden="true" />
            <span v-if="studio.foundedYear" class="studio-page__meta-item">Kuruluş: {{ studio.foundedYear }}</span>
            <span class="studio-page__count-pill">{{ totalResults }} film</span>
          </div>
          <p v-if="studio?.description" class="studio-page__description">
            {{ studio.description }}
          </p>
        </div>
      </header>

      <div class="studio-page__sorts" role="group" aria-label="Sıralama seçenekleri">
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
        show-genre
        :watchlist-ids="watchlistIds"
        empty-title="Bu stüdyoya ait film bulunamadı"
        empty-description="Katalogdaki diğer stüdyolara ve filmlere göz atabilirsin."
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
.studio-page {
  display: flex;
  flex-direction: column;
  gap: 24px;
  padding-block: 36px 56px;
}

.studio-page__header {
  display: flex;
  align-items: flex-start;
  gap: 22px;
  padding: 28px;
  border: 1px solid var(--line-subtle);
  border-radius: var(--radius-xl);
  background:
    radial-gradient(ellipse 60% 100% at 96% 12%, rgba(var(--accent-rgb), 0.1), transparent 62%),
    linear-gradient(145deg, var(--surface-raised) 0%, var(--surface) 100%);
  box-shadow: var(--shadow-card);
}

.studio-page__monogram {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 64px;
  height: 64px;
  flex-shrink: 0;
  border: 1px solid rgba(var(--accent-rgb), 0.28);
  border-radius: var(--radius-lg);
  background:
    linear-gradient(145deg, rgba(var(--accent-rgb), 0.18), rgba(var(--accent-rgb), 0.04)),
    var(--surface-raised);
  color: var(--pearl);
  font-family: var(--font-heading);
  font-size: 22px;
  font-weight: 700;
  letter-spacing: 0.04em;
  box-shadow: inset 0 1px 0 rgba(255, 247, 237, 0.12);
}

.studio-page__info {
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-width: 0;
  max-width: 760px;
}

.studio-page__meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 12px;
  color: var(--accent-soft);
  font-size: 13px;
  font-weight: 500;
}

.studio-page__meta-dot {
  width: 4px;
  height: 4px;
  border-radius: var(--radius-pill);
  background: var(--muted);
  opacity: 0.7;
  flex-shrink: 0;
}

.studio-page__count-pill {
  display: inline-flex;
  align-items: center;
  padding: 4px 11px;
  border: 1px solid var(--line-subtle);
  border-radius: var(--radius-pill);
  background: var(--glass-dark);
  color: var(--pearl);
  font-size: 12px;
  font-weight: 600;
}

.studio-page__description {
  margin: 0;
  color: var(--muted);
  font-size: 15px;
  line-height: 1.65;
}

.studio-page__sorts {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.studio-page__error {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 14px;
}

@media (max-width: 600px) {
  .studio-page {
    padding-block: 28px 36px;
  }

  .studio-page__header {
    flex-direction: column;
    gap: 16px;
    padding: 20px;
  }

  .studio-page__monogram {
    width: 52px;
    height: 52px;
    font-size: 18px;
  }
}
</style>
