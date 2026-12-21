<script setup lang="ts">
import { computed } from 'vue'
import AppIcon from '~/components/atoms/AppIcon.vue'
import AppPosterImage from '~/components/atoms/AppPosterImage.vue'
import AppRatingValue from '~/components/atoms/AppRatingValue.vue'
import AppTag from '~/components/atoms/AppTag.vue'
import type { FilmSummary } from '~/types'

const props = withDefaults(
  defineProps<{
    film: FilmSummary
    showActions?: boolean
    inWatchlist?: boolean
    showGenre?: boolean
    featured?: boolean
  }>(),
  {
    showActions: false,
    inWatchlist: false,
    showGenre: false,
    featured: false,
  },
)

const emit = defineEmits<{
  'quick-view': [film: FilmSummary]
  watchlist: [film: FilmSummary]
}>()

const filmRoute = computed(() => `/filmler/${props.film.id}`)
const primaryGenre = computed(() => props.film.genres[0] ?? null)
const watchlistLabel = computed(() =>
  props.inWatchlist
    ? `${props.film.title} filmini izleme listesinden çıkar`
    : `${props.film.title} filmini izleme listesine ekle`,
)
</script>

<template>
  <article class="film-card" :class="{ 'is-featured': featured }">
    <div class="film-card__media">
      <NuxtLink :to="filmRoute" class="film-card__poster-link" :aria-label="`${film.title} (${film.year})`">
        <AppPosterImage
          :src="film.posterUrl"
          :title="film.title"
          :year="film.year"
          :aspect-ratio="featured ? '4 / 5' : '2 / 3'"
        />
        <span v-if="featured" class="film-card__overlay" aria-hidden="true" />
        <div v-if="featured" class="film-card__featured-content">
          <div class="film-card__featured-meta">
            <span>{{ film.year }}</span>
            <AppRatingValue :value="film.rating" size="sm" />
          </div>
          <h3 class="film-card__featured-title">{{ film.title }}</h3>
          <p v-if="film.director" class="film-card__featured-director">{{ film.director }}</p>
        </div>
      </NuxtLink>

      <div v-if="showActions" class="film-card__actions" :class="{ 'has-active': inWatchlist }">
        <button
          type="button"
          class="film-card__action-btn"
          :class="{ 'is-active': inWatchlist }"
          :aria-label="watchlistLabel"
          :aria-pressed="inWatchlist ? 'true' : 'false'"
          @click.stop="emit('watchlist', film)"
        >
          <AppIcon :name="inWatchlist ? 'bookmark-filled' : 'bookmark'" :size="16" />
        </button>
        <button
          type="button"
          class="film-card__action-btn"
          :aria-label="`${film.title} hızlı önizleme`"
          @click.stop="emit('quick-view', film)"
        >
          <AppIcon name="eye" :size="16" />
        </button>
      </div>
    </div>

    <div v-if="!featured" class="film-card__body">
      <NuxtLink :to="filmRoute" class="film-card__title-link">
        <h3 class="film-card__title">{{ film.title }}</h3>
      </NuxtLink>

      <div class="film-card__meta">
        <span class="film-card__year">{{ film.year }}</span>
        <AppRatingValue :value="film.rating" size="sm" />
      </div>

      <p v-if="film.director" class="film-card__director">{{ film.director }}</p>

      <div v-if="showGenre && primaryGenre" class="film-card__tags">
        <AppTag :label="primaryGenre" variant="subtle" />
      </div>
    </div>
  </article>
</template>

<style scoped>
.film-card {
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-width: 0;
}

.film-card__media {
  position: relative;
  border-radius: var(--radius-md);
  overflow: hidden;
  border: 1px solid var(--line-subtle);
  background: var(--surface);
  box-shadow: var(--shadow-card);
  transition:
    transform var(--motion-editorial),
    border-color var(--motion-fast),
    box-shadow var(--motion-editorial);
}

.film-card__poster-link {
  position: relative;
  display: block;
  text-decoration: none;
  color: inherit;
  border-radius: inherit;
}

.film-card__poster-link:focus-visible {
  outline: 2px solid var(--focus-ring);
  outline-offset: 2px;
}

.film-card__poster-link :deep(.app-poster__img) {
  transition: transform 320ms var(--ease-editorial);
}

@media (hover: hover) and (pointer: fine) {
  .film-card:hover .film-card__media {
    transform: translateY(-3px);
    border-color: var(--line-hover);
    box-shadow: var(--shadow-float);
  }

  .film-card:hover .film-card__poster-link :deep(.app-poster__img) {
    transform: scale(1.035);
  }

  .film-card:hover .film-card__title {
    color: var(--accent-soft);
  }
}

.film-card__overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    180deg,
    rgba(18, 17, 16, 0.04) 28%,
    rgba(18, 17, 16, 0.42) 62%,
    rgba(18, 17, 16, 0.94) 100%
  );
  pointer-events: none;
}

.film-card__featured-content {
  position: absolute;
  inset: auto 0 0 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 24px;
  text-shadow: 0 2px 12px rgba(0, 0, 0, 0.55);
}

.film-card.is-featured .film-card__media {
  border-color: var(--line-subtle);
}

@media (hover: hover) and (pointer: fine) {
  .film-card.is-featured:hover .film-card__media {
    border-color: var(--line-hover);
  }
}

.film-card__featured-meta {
  display: flex;
  align-items: center;
  gap: 12px;
  color: var(--text-soft);
  font-size: 13px;
}

.film-card__featured-title {
  margin: 0;
  color: var(--pearl);
  font-family: var(--font-heading);
  font-size: clamp(22px, 2.5vw, 30px);
  font-weight: 700;
  line-height: 1.16;
  letter-spacing: -0.02em;
}

.film-card__featured-director {
  margin: 0;
  color: var(--text-soft);
  font-size: 13px;
}

.film-card__actions {
  position: absolute;
  top: 8px;
  right: 8px;
  display: flex;
  gap: 8px;
  z-index: 2;
}

.film-card__action-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: var(--touch-secondary);
  min-height: var(--touch-secondary);
  border: 1px solid rgba(255, 247, 237, 0.14);
  border-radius: var(--radius-md);
  background: rgba(18, 17, 16, 0.74);
  color: var(--pearl);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  transition:
    opacity var(--motion-fast),
    background-color var(--motion-fast),
    border-color var(--motion-fast),
    color var(--motion-fast);
}

@media (hover: hover) and (pointer: fine) {
  .film-card__action-btn:not(.is-active) {
    opacity: 0;
  }

  .film-card:hover .film-card__action-btn,
  .film-card:focus-within .film-card__action-btn {
    opacity: 1;
  }
}

.film-card__action-btn:hover {
  background: rgba(53, 48, 43, 0.88);
  border-color: var(--line-hover);
}

.film-card__action-btn.is-active {
  background: var(--accent);
  border-color: var(--accent);
  color: var(--on-accent);
  box-shadow: var(--shadow-accent);
}

.film-card__action-btn:focus-visible {
  outline: 2px solid var(--focus-ring);
  outline-offset: 2px;
}

.film-card__body {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.film-card__title-link {
  text-decoration: none;
  color: inherit;
  border-radius: var(--radius-xs);
}

.film-card__title-link:focus-visible {
  outline: 2px solid var(--focus-ring);
  outline-offset: 2px;
}

.film-card__title {
  margin: 0;
  color: var(--pearl);
  font-family: var(--font-heading);
  font-size: 15px;
  font-weight: 600;
  line-height: 1.3;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  transition: color var(--motion-fast);
}

.film-card__title-link:hover .film-card__title {
  color: var(--accent-soft);
}

.film-card__meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.film-card__year {
  color: var(--muted);
  font-size: 12px;
  font-variant-numeric: tabular-nums;
}

.film-card__director {
  margin: 0;
  color: var(--muted);
  font-size: 12px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.film-card__tags {
  margin-top: 4px;
}

@media (prefers-reduced-motion: reduce) {
  .film-card__media,
  .film-card__poster-link :deep(.app-poster__img),
  .film-card__action-btn,
  .film-card__title {
    transition: none;
  }

  .film-card:hover .film-card__media,
  .film-card:hover .film-card__poster-link :deep(.app-poster__img),
  .film-card__poster-link:hover :deep(.app-poster__img) {
    transform: none;
  }
}
</style>
