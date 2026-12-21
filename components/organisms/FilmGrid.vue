<script setup lang="ts">
import { computed } from 'vue'
import AppAlert from '~/components/atoms/AppAlert.vue'
import AppButton from '~/components/atoms/AppButton.vue'
import AppSkeleton from '~/components/atoms/AppSkeleton.vue'
import EmptyState from '~/components/molecules/EmptyState.vue'
import FilmCard from '~/components/molecules/FilmCard.vue'
import type { FilmSummary } from '~/types'

const props = withDefaults(
  defineProps<{
    films: FilmSummary[]
    loading?: boolean
    error?: string | null
    variant?: 'grid' | 'bento' | 'compact'
    skeletonCount?: number
    showActions?: boolean
    showGenre?: boolean
    watchlistIds?: string[]
    emptyTitle?: string
    emptyDescription?: string
    emptyActionLabel?: string
    emptyActionTo?: string
  }>(),
  {
    loading: false,
    error: null,
    variant: 'grid',
    skeletonCount: 8,
    showActions: false,
    showGenre: false,
    watchlistIds: () => [],
    emptyTitle: 'Film bulunamadı',
    emptyDescription: 'Arama kriterlerini değiştirerek tekrar deneyebilirsin.',
    emptyActionLabel: undefined,
    emptyActionTo: undefined,
  },
)

const emit = defineEmits<{
  retry: []
  'quick-view': [film: FilmSummary]
  watchlist: [film: FilmSummary]
  'empty-action': []
}>()

const watchlistSet = computed(() => new Set(props.watchlistIds))
const featuredFilm = computed(() => (props.variant === 'bento' ? props.films[0] ?? null : null))
const secondaryFilms = computed(() =>
  props.variant === 'bento' ? props.films.slice(1, 5) : props.films,
)
</script>

<template>
  <div class="film-grid-shell">
    <div v-if="loading" class="film-grid" :class="`variant-${variant}`" aria-busy="true" aria-label="Filmler yükleniyor">
      <template v-if="variant === 'bento'">
        <AppSkeleton variant="poster" height="100%" class="film-grid__bento-skeleton-lead" />
        <div class="film-grid__bento-side">
          <div v-for="n in 4" :key="n" class="film-grid__skeleton-card">
            <AppSkeleton variant="poster" />
            <AppSkeleton variant="text" width="76%" />
            <AppSkeleton variant="text" width="48%" />
          </div>
        </div>
      </template>
      <template v-else>
        <div v-for="n in skeletonCount" :key="n" class="film-grid__skeleton-card">
          <AppSkeleton variant="poster" />
          <AppSkeleton variant="text" width="76%" />
          <AppSkeleton variant="text" width="48%" />
        </div>
      </template>
    </div>

    <div v-else-if="error" class="film-grid__error">
      <AppAlert tone="error" title="Filmler yüklenemedi" :message="error" />
      <AppButton variant="secondary" @click="emit('retry')">
        Tekrar dene
      </AppButton>
    </div>

    <EmptyState
      v-else-if="films.length === 0"
      icon="film"
      :title="emptyTitle"
      :description="emptyDescription"
      :action-label="emptyActionLabel"
      :action-to="emptyActionTo"
      @action="emit('empty-action')"
    />

    <div v-else-if="variant === 'bento' && featuredFilm" class="film-grid__bento">
      <FilmCard
        :film="featuredFilm"
        featured
        :show-actions="showActions"
        :in-watchlist="watchlistSet.has(featuredFilm.id)"
        class="film-grid__bento-lead"
        @quick-view="emit('quick-view', $event)"
        @watchlist="emit('watchlist', $event)"
      />

      <div class="film-grid__bento-side">
        <FilmCard
          v-for="film in secondaryFilms"
          :key="film.id"
          :film="film"
          :show-actions="showActions"
          :show-genre="showGenre"
          :in-watchlist="watchlistSet.has(film.id)"
          @quick-view="emit('quick-view', $event)"
          @watchlist="emit('watchlist', $event)"
        />
      </div>
    </div>

    <div v-else class="film-grid" :class="`variant-${variant}`">
      <FilmCard
        v-for="film in secondaryFilms"
        :key="film.id"
        :film="film"
        :show-actions="showActions"
        :show-genre="showGenre"
        :in-watchlist="watchlistSet.has(film.id)"
        @quick-view="emit('quick-view', $event)"
        @watchlist="emit('watchlist', $event)"
      />
    </div>
  </div>
</template>

<style scoped>
.film-grid-shell {
  width: 100%;
  min-width: 0;
}

.film-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 24px 20px;
}

.film-grid.variant-compact {
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px 14px;
}

.film-grid__bento {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr);
  gap: 24px;
  align-items: stretch;
}

.film-grid.variant-bento {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr);
  gap: 24px;
}

.film-grid__bento-lead {
  min-height: 440px;
}

.film-grid__bento-lead :deep(.film-card__media) {
  height: 100%;
  border-radius: var(--radius-xl);
}

.film-grid__bento-lead :deep(.film-card__poster-link) {
  height: 100%;
}

.film-grid__bento-lead :deep(.app-poster) {
  height: 100%;
}

.film-grid__bento-skeleton-lead {
  min-height: 440px;
  border-radius: var(--radius-xl);
}

.film-grid__bento-side {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px;
}

.film-grid__bento-side :deep(.film-card__media) {
  border-radius: var(--radius-lg);
}

.film-grid__skeleton-card {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.film-grid__error {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 14px;
}

@media (max-width: 1080px) {
  .film-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (max-width: 860px) {
  .film-grid__bento,
  .film-grid.variant-bento {
    grid-template-columns: 1fr;
    gap: 20px;
  }

  .film-grid__bento-lead,
  .film-grid__bento-skeleton-lead {
    min-height: 380px;
  }
}

@media (max-width: 680px) {
  .film-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 18px 14px;
  }

  .film-grid__bento-side {
    gap: 16px 12px;
  }
}
</style>
