<script setup lang="ts">
import { reactive, ref } from 'vue'
import AppAlert from '~/components/atoms/AppAlert.vue'
import AppBadge from '~/components/atoms/AppBadge.vue'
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
import { useLibrary } from '~/composables/useLibrary'
import { useToast } from '~/composables/useToast'
import type { FilmRatingValue, Review } from '~/types'
import { validateReviewDraftFields } from '~/utils/validators'

useHead({
  title: 'Yorumlarım — filmkutusu',
})

const library = useLibrary()
const toast = useToast()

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
}

function cancelEdit(): void {
  editingId.value = null
  editErrors.value = {}
}

async function handleSaveEdit(reviewId: string): Promise<void> {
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
    const ok = await library.updateReview(reviewId, {
      title: draft.title.trim(),
      body: draft.body.trim(),
      rating: draft.rating,
      hasSpoiler: draft.hasSpoiler,
    })
    if (ok) {
      toast.success('Yorumun güncellendi.')
      editingId.value = null
    } else {
      toast.error(library.error.value || 'Yorum güncellenemedi.')
    }
  } finally {
    saving.value = false
  }
}

async function handleDelete(review: Review): Promise<void> {
  const ok = await library.deleteReview(review.id)
  if (ok) {
    toast.success('Yorum silindi.')
    if (editingId.value === review.id) {
      cancelEdit()
    }
  } else {
    toast.error(library.error.value || 'Yorum silinemedi.')
  }
}
</script>

<template>
  <div class="my-reviews-page">
    <header class="my-reviews-page__header">
      <div class="my-reviews-page__title-row">
        <AppHeading :level="1" visual-size="lg">Yorumlarım</AppHeading>
        <AppBadge tone="neutral" size="sm">
          {{ library.userReviews.value.length }} yorum
        </AppBadge>
      </div>
      <p class="my-reviews-page__subtitle">
        Yazdığın tüm film yorumlarını düzenleyebilir veya silebilirsin.
      </p>
    </header>

    <AppAlert
      v-if="library.error.value"
      tone="error"
      :message="library.error.value"
    />

    <div
      v-if="library.loading.value"
      class="my-reviews-page__list"
      aria-busy="true"
      aria-label="Yorumlar yükleniyor"
    >
      <AppSkeleton v-for="n in 3" :key="n" variant="rect" height="148px" />
    </div>

    <EmptyState
      v-else-if="library.userReviews.value.length === 0"
      icon="edit"
      title="Henüz yorum yazmadın"
      description="İzlediğin bir filmin detay sayfasına giderek ilk yorumunu paylaşabilirsin."
      action-label="Filmlere göz at"
      action-to="/filmler"
    />

    <div v-else class="my-reviews-page__list">
      <div
        v-for="review in library.userReviews.value"
        :key="review.id"
        class="my-reviews-page__item"
      >
        <form
          v-if="editingId === review.id"
          class="review-edit-form"
          novalidate
          @submit.prevent="handleSaveEdit(review.id)"
        >
          <div class="review-edit-form__head">
            <AppHeading :level="3" visual-size="sm">
              {{ review.filmTitle }} yorumunu düzenle
            </AppHeading>
          </div>

          <div class="review-edit-form__rating">
            <span class="review-edit-form__label">Puanın</span>
            <StarRatingInput v-model="draft.rating" :disabled="saving" />
          </div>

          <FormField
            label="Başlık"
            :for="`edit-review-title-${review.id}`"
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
            :for="`edit-review-body-${review.id}`"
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
            :id="`edit-review-spoiler-${review.id}`"
            v-model="draft.hasSpoiler"
            label="Bu yorum spoiler içeriyor"
            :disabled="saving"
          />

          <div class="review-edit-form__actions">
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
          show-film
          can-edit
          @edit="startEdit"
          @delete="handleDelete"
        />
      </div>
    </div>
  </div>
</template>

<style scoped>
.my-reviews-page {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.my-reviews-page__header {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.my-reviews-page__title-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}

.my-reviews-page__subtitle {
  margin: 0;
  color: var(--muted);
  font-size: 14px;
  line-height: 1.5;
}

.my-reviews-page__list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.review-edit-form {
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

.review-edit-form__rating {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.review-edit-form__label {
  color: var(--pearl);
  font-size: 13px;
  font-weight: 500;
}

.review-edit-form__actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 10px;
}
</style>
