<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue'
import AppAlert from '~/components/atoms/AppAlert.vue'
import AppButton from '~/components/atoms/AppButton.vue'
import AppCheckbox from '~/components/atoms/AppCheckbox.vue'
import AppHeading from '~/components/atoms/AppHeading.vue'
import AppInput from '~/components/atoms/AppInput.vue'
import AppSkeleton from '~/components/atoms/AppSkeleton.vue'
import AppTextarea from '~/components/atoms/AppTextarea.vue'
import EmptyState from '~/components/molecules/EmptyState.vue'
import FormField from '~/components/molecules/FormField.vue'
import ReviewCard from '~/components/molecules/ReviewCard.vue'
import StarRatingInput from '~/components/molecules/StarRatingInput.vue'
import { useToast } from '~/composables/useToast'
import { useAuthStore } from '~/stores/auth'
import { useLibraryStore } from '~/stores/library'
import type { FilmRatingValue, Review } from '~/types'
import { validateReviewDraftFields } from '~/utils/validators'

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
  updated: [review: Review]
}>()

const authStore = useAuthStore()
const libraryStore = useLibraryStore()
const toast = useToast()

const localReviews = ref<Review[]>([])
const loading = ref(false)
const error = ref<string | null>(null)
let requestSeq = 0

const editingId = ref<string | null>(null)
const saving = ref(false)
const editErrors = ref<{ title?: string; body?: string }>({})
const draft = reactive<{
  title: string
  body: string
  rating: FilmRatingValue | null
  hasSpoiler: boolean
}>({
  title: '',
  body: '',
  rating: null,
  hasSpoiler: false,
})

function startEdit(review: Review): void {
  editingId.value = review.id
  draft.title = review.title
  draft.body = review.body
  draft.rating = review.rating
  draft.hasSpoiler = review.hasSpoiler
  editErrors.value = {}
  emit('edit', review)
}

function cancelEdit(): void {
  editingId.value = null
  editErrors.value = {}
}

async function handleSaveEdit(review: Review): Promise<void> {
  const errors = validateReviewDraftFields({
    title: draft.title,
    body: draft.body,
  })
  editErrors.value = errors
  if (errors.title || errors.body) {
    return
  }

  saving.value = true
  try {
    const patch = {
      title: draft.title.trim(),
      body: draft.body.trim(),
      rating: draft.rating,
      hasSpoiler: draft.hasSpoiler,
    }
    const ok = await libraryStore.updateReview(review.id, patch)
    if (ok) {
      const updatedReview: Review = {
        ...review,
        ...patch,
        updatedAt: new Date().toISOString(),
      }
      if (props.filmId) {
        localReviews.value = localReviews.value.map((item) =>
          item.id === review.id ? updatedReview : item,
        )
      }
      emit('updated', updatedReview)
      toast.success('Yorumun güncellendi.')
      editingId.value = null
    } else {
      toast.error(libraryStore.error || 'Yorum güncellenemedi.')
    }
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Yorum güncellenemedi.'
    toast.error(msg)
  } finally {
    saving.value = false
  }
}

function handleDelete(review: Review): void {
  if (editingId.value === review.id) {
    cancelEdit()
  }
  emit('delete', review)
}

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
      <template v-for="review in displayedReviews" :key="review.id">
        <form
          v-if="!compact && editingId === review.id"
          class="reviews-section__edit-form"
          novalidate
          @submit.prevent="handleSaveEdit(review)"
        >
          <div class="reviews-section__edit-head">
            <AppHeading :level="3" visual-size="sm">
              {{ showFilm ? `${review.filmTitle} yorumunu düzenle` : 'Yorumunu düzenle' }}
            </AppHeading>
          </div>

          <div class="reviews-section__edit-rating">
            <span class="reviews-section__edit-label">Puanın</span>
            <StarRatingInput v-model="draft.rating" :disabled="saving" />
          </div>

          <FormField
            label="Başlık"
            :for="`section-edit-title-${review.id}`"
            :error="editErrors.title"
          >
            <template #default="{ id, describedBy, invalid }">
              <AppInput
                :id="id"
                v-model="draft.title"
                :maxlength="120"
                :aria-describedby="describedBy"
                :invalid="invalid"
                :disabled="saving"
              />
            </template>
          </FormField>

          <FormField
            label="Yorum metni"
            :for="`section-edit-body-${review.id}`"
            :error="editErrors.body"
            required
          >
            <template #default="{ id, describedBy, invalid }">
              <AppTextarea
                :id="id"
                v-model="draft.body"
                :rows="4"
                :maxlength="4000"
                :aria-describedby="describedBy"
                :invalid="invalid"
                :disabled="saving"
              />
            </template>
          </FormField>

          <AppCheckbox
            :id="`section-edit-spoiler-${review.id}`"
            v-model="draft.hasSpoiler"
            label="Bu yorum spoiler içeriyor"
            :disabled="saving"
          />

          <div class="reviews-section__edit-actions">
            <AppButton variant="ghost" :disabled="saving" @click="cancelEdit">
              Vazgeç
            </AppButton>
            <AppButton type="submit" variant="primary" :loading="saving">
              Kaydet
            </AppButton>
          </div>
        </form>

        <ReviewCard
          v-else
          :review="review"
          :compact="compact"
          :show-film="showFilm"
          :can-edit="!compact && Boolean(authStore.uid && authStore.uid === review.uid)"
          @edit="startEdit"
          @delete="handleDelete"
        />
      </template>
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

.reviews-section__edit-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 20px;
  border: 1px solid rgba(var(--accent-rgb), 0.35);
  border-top: 2px solid var(--accent);
  border-radius: var(--radius-lg);
  background: var(--surface);
  box-shadow: var(--shadow-card);
}

.reviews-section__edit-rating {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.reviews-section__edit-label {
  color: var(--pearl);
  font-size: 13px;
  font-weight: 500;
}

.reviews-section__edit-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 10px;
}
</style>
