<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import AppAlert from '~/components/atoms/AppAlert.vue'
import AppButton from '~/components/atoms/AppButton.vue'
import AppChip from '~/components/atoms/AppChip.vue'
import AppHeading from '~/components/atoms/AppHeading.vue'
import BreadcrumbNav from '~/components/molecules/BreadcrumbNav.vue'
import SearchBar from '~/components/molecules/SearchBar.vue'
import ReviewsSection from '~/components/organisms/ReviewsSection.vue'
import { useLibrary } from '~/composables/useLibrary'
import { useToast } from '~/composables/useToast'
import type { BreadcrumbItem, Review, ReviewSortOption } from '~/types'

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

const sortBy = ref<ReviewSortOption>('newest')
const filmFilter = ref('')
const loading = ref(false)
const error = ref<string | null>(null)
const reviews = ref<Review[]>([])

async function loadReviews(): Promise<void> {
  if (!import.meta.client) return
  loading.value = true
  error.value = null
  try {
    reviews.value = await library.fetchPublicReviews({ maxItems: 50 })
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Yorumlar yüklenirken bir hata oluştu.'
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  void loadReviews()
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

    <div class="reviews-page__controls" role="group" aria-label="Yorum sıralaması">
      <AppChip
        v-for="option in SORT_OPTIONS"
        :key="option.value"
        :label="option.label"
        :active="sortBy === option.value"
        @click="sortBy = option.value"
      />
    </div>

    <div v-if="error" class="reviews-page__error">
      <AppAlert tone="error" title="Yorumlar yüklenemedi" :message="error" />
      <AppButton variant="secondary" @click="loadReviews">Tekrar dene</AppButton>
    </div>

    <ReviewsSection
      v-else
      :reviews="filteredReviews"
      :auto-fetch="false"
      show-film
      :empty-title="loading ? 'Yorumlar yükleniyor...' : 'Eşleşen yorum bulunamadı'"
      :empty-description="
        loading
          ? 'Topluluk değerlendirmeleri getiriliyor.'
          : 'Farklı bir film adı deneyebilir veya bir film sayfasından ilk yorumu sen yazabilirsin.'
      "
      @delete="handleDeleteReview"
    />
  </div>
</template>

<style scoped>
.reviews-page {
  display: flex;
  flex-direction: column;
  gap: 24px;
  padding-block: 36px 72px;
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

.reviews-page__controls {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.reviews-page__error {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 14px;
}

@media (max-width: 760px) {
  .reviews-page__search {
    width: 100%;
  }
}
</style>
