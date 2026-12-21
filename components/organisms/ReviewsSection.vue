<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import AppAlert from '~/components/atoms/AppAlert.vue'
import AppButton from '~/components/atoms/AppButton.vue'
import AppSkeleton from '~/components/atoms/AppSkeleton.vue'
import EmptyState from '~/components/molecules/EmptyState.vue'
import ReviewCard from '~/components/molecules/ReviewCard.vue'
import { useAuthStore } from '~/stores/auth'
import { useLibraryStore } from '~/stores/library'
import type { Review } from '~/types'

const props = withDefaults(
  defineProps<{
    reviews?: Review[]
    filmId?: string
    compact?: boolean
    showFilm?: boolean
    maxItems?: number
    autoFetch?: boolean
    emptyTitle?: string
    emptyDescription?: string
  }>(),
  {
    reviews: undefined,
    filmId: undefined,
    compact: false,
    showFilm: true,
    maxItems: 6,
    autoFetch: true,
    emptyTitle: 'Henüz yorum yok',
    emptyDescription: 'İlk izleyici notunu yazarak tartışmayı başlatabilirsin.',
  },
)

const emit = defineEmits<{
  edit: [review: Review]
  delete: [review: Review]
}>()

const authStore = useAuthStore()
const libraryStore = useLibraryStore()

const localReviews = ref<Review[]>([])
const loading = ref(false)
const error = ref<string | null>(null)
let requestSeq = 0

const displayedReviews = computed(() => {
  const source = props.reviews ?? (props.filmId ? localReviews.value : libraryStore.publicReviews)
  return props.compact ? source.slice(0, props.maxItems) : source
})

async function loadReviews(): Promise<void> {
  if (!props.autoFetch || props.reviews !== undefined) return
  const seq = ++requestSeq
  loading.value = true
  error.value = null
  try {
    const items = await libraryStore.fetchPublicReviews({
      filmId: props.filmId,
      maxItems: props.compact ? props.maxItems : 24,
    })
    if (seq !== requestSeq) return
    if (props.filmId) {
      localReviews.value = items
    }
  } catch (err) {
    if (seq !== requestSeq) return
    error.value = err instanceof Error ? err.message : 'Yorumlar yüklenirken bir hata oluştu.'
  } finally {
    if (seq === requestSeq) {
      loading.value = false
    }
  }
}

watch(
  () => props.filmId,
  () => {
    if (import.meta.client) {
      void loadReviews()
    }
  },
)

onMounted(() => {
  void loadReviews()
})
</script>

<template>
  <div class="reviews-section" :class="{ 'is-compact': compact }">
    <div v-if="loading" class="reviews-section__list" aria-busy="true" aria-label="Yorumlar yükleniyor">
      <div v-for="n in (compact ? 2 : 3)" :key="n" class="reviews-section__skeleton">
        <div class="reviews-section__skeleton-head">
          <AppSkeleton variant="circle" width="36px" height="36px" />
          <div class="reviews-section__skeleton-meta">
            <AppSkeleton variant="text" width="42%" />
            <AppSkeleton variant="text" width="28%" height="11px" />
          </div>
        </div>
        <AppSkeleton variant="text" width="90%" />
        <AppSkeleton variant="text" width="70%" />
      </div>
    </div>

    <div v-else-if="error" class="reviews-section__error">
      <AppAlert tone="error" :message="error" />
      <AppButton variant="secondary" @click="loadReviews">
        Tekrar dene
      </AppButton>
    </div>

    <EmptyState
      v-else-if="displayedReviews.length === 0"
      icon="edit"
      :title="emptyTitle"
      :description="emptyDescription"
    />

    <div v-else class="reviews-section__list">
      <ReviewCard
        v-for="review in displayedReviews"
        :key="review.id"
        :review="review"
        :compact="compact"
        :show-film="showFilm"
        :can-edit="Boolean(authStore.uid && authStore.uid === review.uid)"
        @edit="emit('edit', $event)"
        @delete="emit('delete', $event)"
      />
    </div>
  </div>
</template>

<style scoped>
.reviews-section {
  width: 100%;
  min-width: 0;
}

.reviews-section__list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.reviews-section.is-compact :deep(.review-card) {
  background: var(--ink);
  border-color: var(--line-subtle);
}

.reviews-section__skeleton {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 20px;
  border: 1px solid var(--line-subtle);
  border-radius: var(--radius-lg);
  background: var(--surface);
  box-shadow: var(--shadow-card);
}

.reviews-section__skeleton-head {
  display: flex;
  align-items: center;
  gap: 12px;
}

.reviews-section__skeleton-meta {
  display: flex;
  flex-direction: column;
  gap: 6px;
  flex: 1;
  min-width: 0;
}

.reviews-section__error {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 12px;
}
</style>
