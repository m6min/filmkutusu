<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import AppAlert from '~/components/atoms/AppAlert.vue'
import AppButton from '~/components/atoms/AppButton.vue'
import AppCheckbox from '~/components/atoms/AppCheckbox.vue'
import AppHeading from '~/components/atoms/AppHeading.vue'
import AppIcon from '~/components/atoms/AppIcon.vue'
import AppInput from '~/components/atoms/AppInput.vue'
import AppPosterImage from '~/components/atoms/AppPosterImage.vue'
import AppRatingValue from '~/components/atoms/AppRatingValue.vue'
import AppSelect from '~/components/atoms/AppSelect.vue'
import AppSkeleton from '~/components/atoms/AppSkeleton.vue'
import AppTag from '~/components/atoms/AppTag.vue'
import AppTextarea from '~/components/atoms/AppTextarea.vue'
import BreadcrumbNav from '~/components/molecules/BreadcrumbNav.vue'
import FormField from '~/components/molecules/FormField.vue'
import StarRatingInput from '~/components/molecules/StarRatingInput.vue'
import DiarySection from '~/components/organisms/DiarySection.vue'
import FilmGrid from '~/components/organisms/FilmGrid.vue'
import ReviewsSection from '~/components/organisms/ReviewsSection.vue'
import { useAuth } from '~/composables/useAuth'
import { useFilms } from '~/composables/useFilms'
import { useLibrary } from '~/composables/useLibrary'
import { useToast } from '~/composables/useToast'
import { useListsStore } from '~/stores/lists'
import { useUiStore } from '~/stores/ui'
import type { BreadcrumbItem, DiaryEntry, FilmRatingValue, FilmSummary, Review, SelectOption } from '~/types'
import { formatCompactCount, formatRuntime, slugifyTr } from '~/utils/format'
import { validateReviewDraftFields } from '~/utils/validators'

definePageMeta({
  middleware: ['valid-film'],
})

const route = useRoute()
const filmsApi = useFilms()
const auth = useAuth()
const library = useLibrary()
const listsStore = useListsStore()
const uiStore = useUiStore()
const toast = useToast()

const filmId = computed(() => {
  const raw = route.params.id
  return Array.isArray(raw) ? raw[0] ?? '' : raw ?? ''
})

const {
  data: detailData,
  pending,
  error,
  refresh,
} = await useAsyncData(
  () => `film-detail-${filmId.value}`,
  async () => {
    try {
      const film = await filmsApi.getFilmById(filmId.value)
      const similar = await filmsApi.getSimilarFilms(filmId.value, 6).catch(() => [] as FilmSummary[])
      return { film, similar }
    } catch (err: unknown) {
      const statusCode =
        typeof err === 'object' && err !== null && 'statusCode' in err
          ? Number((err as { statusCode?: unknown }).statusCode)
          : typeof err === 'object' && err !== null && 'response' in err
            ? Number((err as { response?: { status?: unknown } }).response?.status)
            : 500

      if (statusCode === 404) {
        throw createError({
          statusCode: 404,
          statusMessage: 'Aradığınız film bulunamadı.',
          fatal: false,
        })
      }
      throw err
    }
  },
  {
    watch: [filmId],
  },
)

if (error.value?.statusCode === 404) {
  throw createError({
    statusCode: 404,
    statusMessage: 'Aradığınız film bulunamadı.',
    fatal: false,
  })
}

const film = computed(() => detailData.value?.film ?? null)
const similarFilms = computed(() => detailData.value?.similar ?? [])
const errorMessage = computed<string | null>(() => {
  if (!error.value || error.value.statusCode === 404) return null
  return error.value.message || 'Film detayları yüklenirken bir hata oluştu.'
})

useSeoMeta({
  title: () => (film.value ? `${film.value.title} (${film.value.year}) — filmkutusu` : 'Film detayı — filmkutusu'),
  description: () =>
    film.value?.overview
      ? film.value.overview.slice(0, 160)
      : 'filmkutusu film detayları, puanlar ve izleyici yorumları.',
  ogTitle: () => (film.value ? `${film.value.title} (${film.value.year}) — filmkutusu` : 'Film detayı — filmkutusu'),
  ogDescription: () =>
    film.value?.overview
      ? film.value.overview.slice(0, 160)
      : 'filmkutusu film detayları, puanlar ve izleyici yorumları.',
  ogImage: () => film.value?.backdropUrl || film.value?.posterUrl || undefined,
  ogType: 'video.movie',
})

const breadcrumbs = computed<BreadcrumbItem[]>(() => [
  { label: 'Ana sayfa', to: '/' },
  { label: 'Filmler', to: '/filmler' },
  { label: film.value?.title ?? 'Film detayı' },
])

const filmState = computed(() => (film.value ? library.getFilmState(film.value.id) : null))
const inWatchlist = computed(() => Boolean(filmState.value?.inWatchlist))
const isWatched = computed(() => Boolean(filmState.value?.watched))
const isLiked = computed(() => Boolean(filmState.value?.liked))
const userRating = computed<FilmRatingValue | null>({
  get: () => filmState.value?.rating ?? null,
  set: (value) => {
    if (!film.value) return
    void library.setRating(film.value, value)
  },
})

const watchlistIds = computed<string[]>(() =>
  library.watchlist.value.map((item) => item.filmId),
)

const selectedListId = ref('')
const addingToList = ref(false)

const listOptions = computed<SelectOption[]>(() => [
  { value: '', label: 'Liste seç...' },
  ...listsStore.lists.map((list) => ({
    value: list.id,
    label: `${list.title} (${list.items.length})`,
  })),
])

const filmDiaryEntries = computed(() =>
  film.value
    ? library.diaryEntries.value.filter((entry) => entry.filmId === film.value?.id)
    : [],
)

const reviewKey = ref(0)
const reviewSubmitting = ref(false)
const reviewErrors = reactive<{ title?: string; body?: string; general?: string }>({})
const reviewDraft = reactive<{
  title: string
  body: string
  rating: FilmRatingValue | null
  hasSpoiler: boolean
  watchedAt: string
}>({
  title: '',
  body: '',
  rating: null,
  hasSpoiler: false,
  watchedAt: '',
})

watch(
  () => filmState.value?.rating,
  (next) => {
    if (reviewDraft.rating === null && next !== undefined && next !== null) {
      reviewDraft.rating = next
    }
  },
  { immediate: true },
)

async function handleToggleWatchlist(): Promise<void> {
  if (!film.value) return
  await library.toggleWatchlist(film.value)
}

async function handleToggleWatched(): Promise<void> {
  if (!film.value) return
  await library.toggleWatched(film.value)
}

async function handleToggleLiked(): Promise<void> {
  if (!film.value) return
  await library.toggleLiked(film.value)
}

async function handleAddToList(): Promise<void> {
  if (!film.value) return
  if (!auth.isAuthenticated.value) {
    uiStore.openModal('login', {
      redirectTo: route.fullPath,
      reason: 'Özel listeye film eklemek için oturum açın.',
    })
    return
  }
  if (!selectedListId.value) return
  addingToList.value = true
  try {
    const ok = await listsStore.addFilmToList(selectedListId.value, film.value)
    if (ok) {
      toast.success(`${film.value.title} seçili listeye eklendi.`)
      selectedListId.value = ''
    } else if (listsStore.error) {
      toast.error(listsStore.error)
    }
  } finally {
    addingToList.value = false
  }
}

function handleOpenNewList(): void {
  if (!auth.isAuthenticated.value) {
    uiStore.openModal('login', {
      redirectTo: route.fullPath,
      reason: 'Yeni film listesi oluşturmak için oturum açın.',
    })
    return
  }
  uiStore.openModal('list-editor')
}

async function handleReviewSubmit(): Promise<void> {
  if (!film.value) return
  reviewErrors.title = undefined
  reviewErrors.body = undefined
  reviewErrors.general = undefined

  const validation = validateReviewDraftFields({
    title: reviewDraft.title,
    body: reviewDraft.body,
  })
  if (validation.title || validation.body) {
    reviewErrors.title = validation.title
    reviewErrors.body = validation.body
    return
  }

  reviewSubmitting.value = true
  try {
    const created = await library.submitReview(film.value, {
      filmId: film.value.id,
      rating: reviewDraft.rating ?? userRating.value,
      title: reviewDraft.title.trim(),
      body: reviewDraft.body.trim(),
      hasSpoiler: reviewDraft.hasSpoiler,
      watchedAt: reviewDraft.watchedAt || null,
    })
    if (created) {
      reviewDraft.title = ''
      reviewDraft.body = ''
      reviewDraft.hasSpoiler = false
      reviewDraft.watchedAt = ''
      reviewKey.value += 1
    } else if (library.error.value) {
      reviewErrors.general = library.error.value
    }
  } finally {
    reviewSubmitting.value = false
  }
}

async function handleDeleteDiaryEntry(entry: DiaryEntry): Promise<void> {
  const ok = await library.deleteDiaryEntry(entry.id)
  if (ok) {
    toast.success('Günlük kaydı silindi.')
  } else {
    toast.error(library.error.value || 'Günlük kaydı silinemedi.')
  }
}

async function handleDeleteReview(review: Review): Promise<void> {
  const ok = await library.deleteReview(review.id)
  if (ok) {
    toast.success('Yorumunuz silindi.')
    reviewKey.value += 1
  } else {
    toast.error(library.error.value || 'Yorum silinemedi.')
  }
}

function handleQuickView(target: FilmSummary): void {
  uiStore.openModal('quick-view', { filmId: target.id })
}

async function handleSimilarWatchlist(target: FilmSummary): Promise<void> {
  await library.toggleWatchlist(target)
}

const backdropStyle = computed(() => {
  if (film.value?.backdropUrl) {
    return { backgroundImage: `url('${film.value.backdropUrl}')` }
  }
  return undefined
})
</script>

<template>
  <div class="film-detail-page">
    <div v-if="pending" class="shell film-detail__loading" aria-busy="true" aria-label="Film yükleniyor">
      <AppSkeleton variant="poster" height="360px" />
      <div class="film-detail__loading-lines">
        <AppSkeleton variant="text" width="55%" height="36px" />
        <AppSkeleton variant="text" width="35%" />
        <AppSkeleton variant="rect" height="120px" />
      </div>
    </div>

    <div v-else-if="errorMessage" class="shell film-detail__error">
      <AppAlert tone="error" title="Film yüklenemedi" :message="errorMessage" />
      <AppButton variant="secondary" @click="refresh">Tekrar dene</AppButton>
    </div>

    <template v-else-if="film">
      <section class="film-hero">
        <div class="film-hero__backdrop" :style="backdropStyle" aria-hidden="true" />
        <div class="film-hero__scrim" aria-hidden="true" />

        <div class="shell film-hero__content">
          <BreadcrumbNav :items="breadcrumbs" />

          <div class="film-hero__grid">
            <div class="film-hero__poster">
              <AppPosterImage
                :src="film.posterUrl"
                :title="film.title"
                :year="film.year"
                loading="eager"
              />
            </div>

            <div class="film-hero__info">
              <p v-if="film.tagline" class="film-hero__tagline">{{ film.tagline }}</p>
              <AppHeading :level="1" visual-size="xl">
                {{ film.title }}
              </AppHeading>
              <p v-if="film.originalTitle && film.originalTitle !== film.title" class="film-hero__original">
                {{ film.originalTitle }}
              </p>

              <div class="film-hero__meta">
                <span>{{ film.year }}</span>
                <span class="film-hero__meta-dot" aria-hidden="true" />
                <span>{{ formatRuntime(film.runtime) }}</span>
                <template v-if="film.director">
                  <span class="film-hero__meta-dot" aria-hidden="true" />
                  <span>{{ film.director }}</span>
                </template>
                <span class="film-hero__rating-pill">
                  <AppRatingValue :value="film.rating" />
                  <span v-if="film.voteCount > 0" class="film-hero__votes">
                    ({{ formatCompactCount(film.voteCount) }} oy)
                  </span>
                </span>
              </div>

              <div v-if="film.genres.length > 0" class="film-hero__tags" aria-label="Türler">
                <AppTag
                  v-for="genre in film.genres"
                  :key="genre"
                  :label="genre"
                  :to="`/turler/${slugifyTr(genre)}`"
                />
              </div>

              <p class="film-hero__overview">{{ film.overview || 'Bu film için henüz özet eklenmedi.' }}</p>

              <div class="film-hero__credits">
                <div v-if="film.cast.length > 0" class="film-hero__credit-row">
                  <span class="film-hero__credit-label">Oyuncular</span>
                  <span>{{ film.cast.slice(0, 8).join(', ') }}</span>
                </div>
                <div v-if="film.countries.length > 0" class="film-hero__credit-row">
                  <span class="film-hero__credit-label">Ülke</span>
                  <span>{{ film.countries.join(', ') }}</span>
                </div>
                <div v-if="film.studios.length > 0" class="film-hero__credit-row">
                  <span class="film-hero__credit-label">Stüdyolar</span>
                  <div class="film-hero__studio-tags">
                    <AppTag
                      v-for="studio in film.studios"
                      :key="studio"
                      :label="studio"
                      variant="subtle"
                      :to="`/studyolar/${slugifyTr(studio)}`"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div class="shell film-detail__body">
        <section class="film-actions-card" aria-label="Film işlemleri">
          <div class="film-actions-card__zone film-actions-card__zone--status">
            <span class="film-actions-card__label">Durum</span>
            <div class="film-actions-card__buttons">
              <AppButton
                :variant="inWatchlist ? 'primary' : 'secondary'"
                @click="handleToggleWatchlist"
              >
                <AppIcon :name="inWatchlist ? 'bookmark-filled' : 'bookmark'" :size="18" />
                <span>{{ inWatchlist ? 'İzleme listesinde' : 'İzleme listesine ekle' }}</span>
              </AppButton>

              <AppButton
                :variant="isWatched ? 'primary' : 'secondary'"
                @click="handleToggleWatched"
              >
                <AppIcon name="check" :size="18" />
                <span>{{ isWatched ? 'İzlendi' : 'İzlendi işaretle' }}</span>
              </AppButton>

              <AppButton
                :variant="isLiked ? 'priority' : 'secondary'"
                @click="handleToggleLiked"
              >
                <AppIcon :name="isLiked ? 'heart-filled' : 'heart'" :size="18" />
                <span>{{ isLiked ? 'Beğenildi' : 'Beğen' }}</span>
              </AppButton>
            </div>
          </div>

          <div class="film-actions-card__zone film-actions-card__rating">
            <span class="film-actions-card__label">Puanın</span>
            <StarRatingInput v-model="userRating" />
          </div>

          <div class="film-actions-card__zone film-actions-card__list-picker">
            <span class="film-actions-card__label">Listeye ekle</span>
            <div class="film-actions-card__list-controls">
              <template v-if="auth.isAuthenticated.value">
                <div class="film-actions-card__select-row">
                  <AppSelect
                    v-model="selectedListId"
                    :options="listOptions"
                    aria-label="Özel liste seç"
                  />
                  <AppButton
                    variant="secondary"
                    :disabled="!selectedListId"
                    :loading="addingToList"
                    @click="handleAddToList"
                  >
                    Listeye ekle
                  </AppButton>
                </div>
              </template>
              <AppButton variant="ghost" size="compact" @click="handleOpenNewList">
                <AppIcon name="plus" :size="16" />
                <span>Yeni liste oluştur</span>
              </AppButton>
            </div>
          </div>
        </section>

        <div class="film-detail__reading-column">
          <DiarySection
            :film="film"
            :entries="filmDiaryEntries"
            @delete="handleDeleteDiaryEntry"
          />
        </div>

        <section class="film-reviews-panel" aria-labelledby="film-reviews-heading">
          <div class="film-reviews-panel__header">
            <AppHeading id="film-reviews-heading" :level="2" visual-size="lg">
              Yorumlar
            </AppHeading>
          </div>

          <form class="review-form" novalidate @submit.prevent="handleReviewSubmit">
            <AppHeading :level="3" visual-size="sm">Yorum yaz</AppHeading>
            <AppAlert v-if="reviewErrors.general" tone="error" :message="reviewErrors.general" />

            <div class="review-form__top">
              <FormField label="Başlık (isteğe bağlı)" for="review-title" :error="reviewErrors.title">
                <template #default="{ id }">
                  <AppInput
                    :id="id"
                    v-model="reviewDraft.title"
                    placeholder="Kısa bir başlık..."
                    :maxlength="120"
                    :disabled="reviewSubmitting"
                  />
                </template>
              </FormField>

              <FormField label="İzleme tarihi" for="review-date">
                <template #default="{ id }">
                  <AppInput
                    :id="id"
                    v-model="reviewDraft.watchedAt"
                    type="date"
                    :disabled="reviewSubmitting"
                  />
                </template>
              </FormField>
            </div>

            <div class="review-form__rating">
              <span class="review-form__label">Puanın</span>
              <StarRatingInput v-model="reviewDraft.rating" :disabled="reviewSubmitting" />
            </div>

            <FormField label="Yorumun" for="review-body" required :error="reviewErrors.body">
              <template #default="{ id }">
                <AppTextarea
                  :id="id"
                  v-model="reviewDraft.body"
                  :rows="4"
                  :maxlength="4000"
                  placeholder="Bu film sende nasıl bir iz bıraktı?"
                  :disabled="reviewSubmitting"
                />
              </template>
            </FormField>

            <div class="review-form__footer">
              <AppCheckbox
                id="review-spoiler"
                v-model="reviewDraft.hasSpoiler"
                label="Bu yorum spoiler içeriyor"
                :disabled="reviewSubmitting"
              />
              <AppButton type="submit" variant="primary" :loading="reviewSubmitting">
                Yorumu yayınla
              </AppButton>
            </div>
          </form>

          <ReviewsSection
            :key="`${film.id}-${reviewKey}`"
            :film-id="film.id"
            :show-film="false"
            empty-title="Bu film için henüz yorum yok"
            empty-description="İlk yorumu sen yazarak düşüncelerini paylaşabilirsin."
            @delete="handleDeleteReview"
          />
        </section>

        <section v-if="similarFilms.length > 0" class="film-similar" aria-labelledby="similar-heading">
          <div class="section-heading">
            <h2 id="similar-heading">Benzer filmler</h2>
          </div>

          <FilmGrid
            :films="similarFilms"
            show-actions
            :watchlist-ids="watchlistIds"
            @quick-view="handleQuickView"
            @watchlist="handleSimilarWatchlist"
          />
        </section>
      </div>
    </template>
  </div>
</template>

<style scoped>
.film-detail-page {
  min-width: 0;
}

.film-detail__loading {
  display: grid;
  grid-template-columns: 260px minmax(0, 1fr);
  gap: 28px;
  padding-block: 48px;
}

.film-detail__loading-lines {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.film-detail__error {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 16px;
  padding-block: 48px;
}

.film-hero {
  position: relative;
  overflow: hidden;
  isolation: isolate;
  border-bottom: 1px solid var(--line);
  background: var(--ink);
}

.film-hero__backdrop {
  position: absolute;
  inset: 0;
  background-position: center 22%;
  background-size: cover;
  opacity: 0.48;
  transform: scale(1.01);
  z-index: -2;
}

.film-hero__scrim {
  position: absolute;
  inset: 0;
  background:
    linear-gradient(90deg, rgba(18, 17, 16, 0.94) 0%, rgba(18, 17, 16, 0.78) 45%, rgba(18, 17, 16, 0.42) 100%),
    linear-gradient(180deg, rgba(18, 17, 16, 0.42) 0%, rgba(18, 17, 16, 0.24) 48%, var(--ink) 100%);
  z-index: -1;
}

.film-hero__content {
  display: flex;
  flex-direction: column;
  gap: 24px;
  padding-block: 36px 48px;
}

.film-hero__grid {
  display: grid;
  grid-template-columns: 260px minmax(0, 1fr);
  gap: 32px;
  align-items: start;
}

.film-hero__poster {
  position: relative;
  border-radius: var(--radius-lg);
  overflow: hidden;
  border: 1px solid var(--line-subtle);
  box-shadow: var(--shadow-float);
}

.film-hero__poster::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
  box-shadow: inset 0 0 0 1px rgba(255, 247, 237, 0.16);
  pointer-events: none;
}

.film-hero__info {
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-width: 0;
}

.film-hero__tagline {
  margin: 0;
  color: var(--accent-soft);
  font-size: 14px;
  font-style: italic;
}

.film-hero__original {
  margin: -8px 0 0;
  color: var(--muted);
  font-size: 14px;
}

.film-hero__meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px 12px;
  color: var(--text-soft);
  font-size: 14px;
}

.film-hero__meta-dot {
  width: 4px;
  height: 4px;
  border-radius: var(--radius-pill);
  background: var(--muted);
  opacity: 0.7;
  flex-shrink: 0;
}

.film-hero__rating-pill {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 5px 12px;
  border: 1px solid var(--line-subtle);
  border-radius: var(--radius-pill);
  background: var(--glass-dark);
}

.film-hero__votes {
  color: var(--muted);
  font-size: 13px;
}

.film-hero__tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.film-hero__overview {
  margin: 0;
  max-width: 72ch;
  color: var(--text-soft);
  font-size: 15px;
  line-height: 1.75;
}

.film-hero__credits {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding-top: 8px;
}

.film-hero__credit-row {
  display: grid;
  grid-template-columns: 100px minmax(0, 1fr);
  gap: 12px;
  align-items: start;
  color: var(--text-soft);
  font-size: 14px;
  line-height: 1.6;
}

.film-hero__credit-label {
  color: var(--muted);
  font-weight: 500;
}

.film-hero__studio-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.film-detail__body {
  display: flex;
  flex-direction: column;
  gap: 40px;
  padding-block: 36px 56px;
}

.film-detail__reading-column {
  width: 100%;
  max-width: 860px;
}

.film-actions-card {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 20px 24px;
  padding: 24px;
  border: 1px solid var(--line-subtle);
  border-radius: var(--radius-xl);
  background: var(--surface);
  box-shadow: var(--shadow-card);
  align-items: start;
}

.film-actions-card__zone {
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-width: 0;
}

.film-actions-card__buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.film-actions-card__rating {
  padding-left: 24px;
  border-left: 1px solid var(--line-subtle);
}

.film-actions-card__label {
  color: var(--muted);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.film-actions-card__list-picker {
  grid-column: 1 / -1;
  padding-top: 18px;
  border-top: 1px solid var(--line-subtle);
}

.film-actions-card__list-controls {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
}

.film-actions-card__select-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  flex: 1 1 320px;
}

.film-actions-card__select-row :deep(select) {
  max-width: 300px;
}

.film-reviews-panel {
  display: flex;
  flex-direction: column;
  gap: 24px;
  width: 100%;
  max-width: 860px;
}

.review-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 24px;
  border: 1px solid var(--line);
  border-radius: var(--radius-lg);
  background: var(--surface);
}

.review-form__top {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 220px);
  gap: 16px;
}

.review-form__rating {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.review-form__label {
  color: var(--pearl);
  font-size: 13px;
  font-weight: 500;
}

.review-form__footer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
}

.film-similar {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

@media (max-width: 860px) {
  .film-detail__loading,
  .film-hero__grid {
    grid-template-columns: 180px minmax(0, 1fr);
    gap: 24px;
  }

  .film-actions-card {
    grid-template-columns: 1fr;
  }

  .film-actions-card__rating {
    padding-left: 0;
    padding-top: 18px;
    border-left: none;
    border-top: 1px solid var(--line-subtle);
  }

  .review-form__top {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 640px) {
  .film-detail__loading,
  .film-hero__grid {
    grid-template-columns: 1fr;
    justify-items: center;
    text-align: center;
  }

  .film-hero__poster {
    width: 100%;
    max-width: 220px;
  }

  .film-hero__info {
    align-items: center;
  }

  .film-hero__meta,
  .film-hero__tags,
  .film-hero__studio-tags {
    justify-content: center;
  }

  .film-hero__credits {
    width: 100%;
  }

  .film-hero__credit-row {
    grid-template-columns: 1fr;
    gap: 4px;
    text-align: center;
  }
}

@media (max-width: 600px) {
  .film-detail__body {
    gap: 32px;
    padding-block: 28px 36px;
  }

  .film-actions-card,
  .review-form {
    padding: 18px;
  }

  .film-actions-card__select-row {
    flex-direction: column;
    align-items: stretch;
    flex: 1 1 100%;
  }

  .film-actions-card__select-row :deep(select) {
    width: 100%;
    max-width: 100%;
  }
}
</style>
