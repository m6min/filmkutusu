<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import AppAlert from '~/components/atoms/AppAlert.vue'
import AppButton from '~/components/atoms/AppButton.vue'
import AppChip from '~/components/atoms/AppChip.vue'
import AppHeading from '~/components/atoms/AppHeading.vue'
import AppSkeleton from '~/components/atoms/AppSkeleton.vue'
import BreadcrumbNav from '~/components/molecules/BreadcrumbNav.vue'
import PaginationBar from '~/components/molecules/PaginationBar.vue'
import SearchBar from '~/components/molecules/SearchBar.vue'
import ReviewsSection from '~/components/organisms/ReviewsSection.vue'
import { useLibrary } from '~/composables/useLibrary'
import { useToast } from '~/composables/useToast'
import type { BreadcrumbItem, Review, ReviewSortOption } from '~/types'

const PAGE_SIZE = 10

const route = useRoute()
const router = useRouter()
const library = useLibrary()
const toast = useToast()

useSeoMeta({
  title: 'Topluluk yorumları — filmkutusu',
  description:
    'filmkutusu üyelerinin yazdığı en yeni ve en yüksek puanlı film yorumlarını keşfet.',
  ogTitle: 'Topluluk yorumları — filmkutusu',
  ogDescription:
    'filmkutusu üyelerinin yazdığı en yeni ve en yüksek puanlı film yorumlarını keşfet.',
  ogType: 'website',
})

const breadcrumbs: BreadcrumbItem[] = [
  { label: 'Ana sayfa', to: '/' },
  { label: 'Yorumlar' },
]

const SORT_OPTIONS: Array<{ value: ReviewSortOption; label: string }> = [
  { value: 'newest', label: 'En yeni' },
  { value: 'oldest', label: 'En eski' },
  { value: 'highest', label: 'En yüksek puan' },
  { value: 'lowest', label: 'En düşük puan' },
]

function readPageQuery(value: unknown): number {
  const raw = Array.isArray(value) ? value[0] : value
  if (typeof raw !== 'string') return 1
  const parsed = Number.parseInt(raw, 10)
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 1
}

const sortBy = ref<ReviewSortOption>('newest')
const filmFilter = ref('')
const currentPage = ref<number>(readPageQuery(route.query.page))
const hasLoaded = ref(false)
const loading = ref(false)
const error = ref<string | null>(null)
const reviews = ref<Review[]>([])

function syncPageQuery(nextPage: number): void {
  const normalized = nextPage > 1 ? nextPage : 1
  const currentQueryPage = readPageQuery(route.query.page)
  const hasPageParam = route.query.page !== undefined
  if (normalized === currentQueryPage && (normalized > 1 ? hasPageParam : !hasPageParam)) {
    return
  }

  const nextQuery = { ...route.query }
  if (normalized > 1) {
    nextQuery.page = String(normalized)
  } else {
    delete nextQuery.page
  }

  void router.replace({ query: nextQuery })
}

async function loadReviews(): Promise<void> {
  if (!import.meta.client) return
  loading.value = true
  error.value = null
  try {
    reviews.value = await library.fetchPublicReviews({ maxItems: 120 })
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Yorumlar yüklenirken bir hata oluştu.'
  } finally {
    loading.value = false
    hasLoaded.value = true
  }
}

onMounted(() => {
  void loadReviews()
})

watch(
  () => route.query.page,
  (nextQueryPage) => {
    currentPage.value = readPageQuery(nextQueryPage)
  },
)

watch([filmFilter, sortBy], () => {
  currentPage.value = 1
  syncPageQuery(1)
})

const filteredReviews = computed<Review[]>(() => {
  const term = filmFilter.value.trim().toLocaleLowerCase('tr-TR')
  let list = [...reviews.value]

  if (term) {
    list = list.filter(
      (item) =>
        item.filmTitle.toLocaleLowerCase('tr-TR').includes(term) ||
        item.authorUsername.toLocaleLowerCase('tr-TR').includes(term) ||
        item.title.toLocaleLowerCase('tr-TR').includes(term),
    )
  }

  list.sort((a, b) => {
    if (sortBy.value === 'oldest') {
      return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    }
    if (sortBy.value === 'highest') {
      return (b.rating ?? 0) - (a.rating ?? 0)
    }
    if (sortBy.value === 'lowest') {
      return (a.rating ?? 0) - (b.rating ?? 0)
    }
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  })

  return list
})

const totalReviews = computed(() => filteredReviews.value.length)
const totalPages = computed(() => Math.max(1, Math.ceil(totalReviews.value / PAGE_SIZE)))
const safePage = computed(() => Math.min(currentPage.value, totalPages.value))
const paginatedReviews = computed<Review[]>(() => {
  const start = (safePage.value - 1) * PAGE_SIZE
  return filteredReviews.value.slice(start, start + PAGE_SIZE)
})

watch([hasLoaded, totalPages], ([loaded, maxPage]) => {
  // Ilk yukleme bitmeden sayfa parametresi sifirlanmaz.
  if (loaded && !loading.value && currentPage.value > maxPage) {
    currentPage.value = maxPage
    syncPageQuery(maxPage)
  }
})

function handlePageChange(nextPage: number): void {
  const target = Math.max(1, Math.min(totalPages.value, nextPage))
  currentPage.value = target
  syncPageQuery(target)
  if (import.meta.client) {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' })
  }
}

function handleReviewUpdated(updated: Review): void {
  reviews.value = reviews.value.map((item) => (item.id === updated.id ? updated : item))
}

async function handleDeleteReview(review: Review): Promise<void> {
  const ok = await library.deleteReview(review.id)
  if (ok) {
    reviews.value = reviews.value.filter((item) => item.id !== review.id)
    toast.success('Yorumunuz silindi.')
  } else {
    toast.error(library.error.value || 'Yorum silinemedi.')
  }
}

function handleClearFilter(): void {
  filmFilter.value = ''
}
</script>

<template>
  <div class="shell reviews-page">
    <BreadcrumbNav :items="breadcrumbs" />

    <header class="reviews-page__header">
      <div class="reviews-page__title-group">
        <AppHeading :level="1" visual-size="xl" eyebrow="Topluluk">
          İzleyenlerin gözünden
        </AppHeading>
        <p class="reviews-page__subtitle">
          Üyelerin paylaştığı son değerlendirmeleri sırala ve film adına göre filtrele.
        </p>
      </div>

      <SearchBar
        v-model="filmFilter"
        class="reviews-page__search"
        placeholder="Film veya üye adı ile filtrele..."
        button-label="Filtrele"
        @clear="handleClearFilter"
      />
    </header>

    <div class="reviews-page__toolbar">
      <div class="reviews-page__controls" role="group" aria-label="Yorum sıralaması">
        <AppChip
          v-for="option in SORT_OPTIONS"
          :key="option.value"
          :label="option.label"
          :active="sortBy === option.value"
          @click="sortBy = option.value"
        />
      </div>

      <p v-if="hasLoaded && !error && totalReviews > 0" class="reviews-page__summary">
        {{ totalReviews }} yorum
        <template v-if="totalPages > 1"> · Sayfa {{ safePage }} / {{ totalPages }}</template>
      </p>
    </div>

    <div v-if="error" class="reviews-page__error">
      <AppAlert tone="error" title="Yorumlar yüklenemedi" :message="error" />
      <AppButton variant="secondary" @click="loadReviews">Tekrar dene</AppButton>
    </div>

    <div v-else-if="loading" class="reviews-page__skeletons" aria-busy="true" aria-label="Yorumlar yükleniyor">
      <div v-for="n in 3" :key="n" class="reviews-page__skeleton-card">
        <div class="reviews-page__skeleton-head">
          <AppSkeleton variant="circle" width="40px" height="40px" />
          <div class="reviews-page__skeleton-meta">
            <AppSkeleton variant="text" width="32%" />
            <AppSkeleton variant="text" width="22%" height="12px" />
          </div>
        </div>
        <AppSkeleton variant="text" width="54%" height="16px" />
        <AppSkeleton variant="text" width="94%" />
        <AppSkeleton variant="text" width="76%" />
      </div>
    </div>

    <template v-else>
      <ReviewsSection
        :reviews="paginatedReviews"
        :auto-fetch="false"
        show-film
        empty-title="Eşleşen yorum bulunamadı"
        empty-description="Farklı bir film adı deneyebilir veya bir film sayfasından ilk yorumu sen yazabilirsin."
        @updated="handleReviewUpdated"
        @delete="handleDeleteReview"
      />

      <PaginationBar
        v-if="totalPages > 1"
        :page="safePage"
        :total-pages="totalPages"
        aria-label="Yorum sayfalama"
        class="reviews-page__pagination"
        @change="handlePageChange"
      />
    </template>
  </div>
</template>

<style scoped>
.reviews-page {
  display: flex;
  flex-direction: column;
  gap: 24px;
  padding-block: 36px 56px;
}

.reviews-page__header {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 20px;
}

.reviews-page__title-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
  max-width: 620px;
}

.reviews-page__subtitle {
  margin: 0;
  color: var(--muted);
  font-size: 15px;
  line-height: 1.6;
}

.reviews-page__search {
  width: min(100%, 400px);
}

.reviews-page__toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding-bottom: 16px;
  border-bottom: 1px solid var(--line-subtle);
}

.reviews-page__skeletons {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.reviews-page__skeleton-card {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 20px;
  border: 1px solid var(--line-subtle);
  border-radius: var(--radius-lg);
  background: var(--surface);
  box-shadow: var(--shadow-card);
}

.reviews-page__skeleton-head {
  display: flex;
  align-items: center;
  gap: 12px;
}

.reviews-page__skeleton-meta {
  display: flex;
  flex-direction: column;
  gap: 6px;
  flex: 1;
  min-width: 0;
}

.reviews-page__controls {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.reviews-page__summary {
  margin: 0;
  color: var(--muted);
  font-size: 13px;
  font-variant-numeric: tabular-nums;
}

.reviews-page__pagination {
  margin-top: 8px;
}

.reviews-page__error {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 14px;
}

@media (max-width: 760px) {
  .reviews-page {
    padding-block: 28px 36px;
  }

  .reviews-page__search {
    width: 100%;
  }
}
</style>
