<script setup lang="ts">
import { computed, ref } from 'vue'
import AppAlert from '~/components/atoms/AppAlert.vue'
import AppBadge from '~/components/atoms/AppBadge.vue'
import AppButton from '~/components/atoms/AppButton.vue'
import AppHeading from '~/components/atoms/AppHeading.vue'
import AppIcon from '~/components/atoms/AppIcon.vue'
import AppPosterImage from '~/components/atoms/AppPosterImage.vue'
import AppRatingValue from '~/components/atoms/AppRatingValue.vue'
import AppSkeleton from '~/components/atoms/AppSkeleton.vue'
import EmptyState from '~/components/molecules/EmptyState.vue'
import { useLibrary } from '~/composables/useLibrary'
import type { UserFilmState } from '~/types'

type LibraryTab = 'watchlist' | 'watched' | 'liked'

useHead({
  title: 'Film kutum — filmkutusu',
})

const library = useLibrary()
const activeTab = ref<LibraryTab>('watchlist')
const busyId = ref<string | null>(null)

const tabs = computed<Array<{ key: LibraryTab; label: string; count: number }>>(() => [
  { key: 'watchlist', label: 'İzleme listem', count: library.watchlist.value.length },
  { key: 'watched', label: 'İzlediklerim', count: library.watchedFilms.value.length },
  { key: 'liked', label: 'Beğendiklerim', count: library.likedFilms.value.length },
])

const activeItems = computed<UserFilmState[]>(() => {
  if (activeTab.value === 'watched') return library.watchedFilms.value
  if (activeTab.value === 'liked') return library.likedFilms.value
  return library.watchlist.value
})

const emptyMeta = computed(() => {
  if (activeTab.value === 'watched') {
    return {
      title: 'Henüz izlediğin film yok',
      description: 'İzlediğin filmleri işaretleyerek arşivini oluşturabilir ve puanlayabilirsin.',
    }
  }
  if (activeTab.value === 'liked') {
    return {
      title: 'Henüz beğendiğin film yok',
      description: 'Sende iz bırakan filmleri beğenerek bu alanda bir araya getirebilirsin.',
    }
  }
  return {
    title: 'İzleme listen boş',
    description: 'Keşfettiğin filmleri izleme listene ekleyip daha sonra kolayca bulabilirsin.',
  }
})

function toFilmRef(item: UserFilmState) {
  return {
    id: item.filmId,
    title: item.filmTitle,
    year: item.filmYear,
    posterUrl: item.filmPosterUrl,
  }
}

async function handleToggleWatchlist(item: UserFilmState): Promise<void> {
  busyId.value = item.filmId
  try {
    await library.toggleWatchlist(toFilmRef(item))
  } finally {
    busyId.value = null
  }
}

async function handleToggleWatched(item: UserFilmState): Promise<void> {
  busyId.value = item.filmId
  try {
    await library.toggleWatched(toFilmRef(item))
  } finally {
    busyId.value = null
  }
}

async function handleToggleLiked(item: UserFilmState): Promise<void> {
  busyId.value = item.filmId
  try {
    await library.toggleLiked(toFilmRef(item))
  } finally {
    busyId.value = null
  }
}
</script>

<template>
  <div class="library-page">
    <header class="library-page__header">
      <AppHeading :level="1" visual-size="lg">Film kutum</AppHeading>
      <p class="library-page__subtitle">
        İzleme listendeki, izlediğin ve beğendiğin filmleri tek yerden yönet.
      </p>
    </header>

    <div class="library-page__tabs" role="tablist" aria-label="Film kutusu sekmeleri">
      <button
        v-for="tab in tabs"
        :key="tab.key"
        type="button"
        role="tab"
        class="library-page__tab"
        :class="{ 'is-active': activeTab === tab.key }"
        :aria-selected="activeTab === tab.key ? 'true' : 'false'"
        @click="activeTab = tab.key"
      >
        <span>{{ tab.label }}</span>
        <span class="library-page__count">{{ tab.count }}</span>
      </button>
    </div>

    <AppAlert
      v-if="library.error.value"
      tone="error"
      :message="library.error.value"
    />

    <div
      v-if="library.loading.value"
      class="library-page__grid"
      aria-busy="true"
      aria-label="Filmler yükleniyor"
    >
      <AppSkeleton v-for="n in 4" :key="n" variant="rect" height="164px" />
    </div>

    <EmptyState
      v-else-if="activeItems.length === 0"
      icon="bookmark"
      :title="emptyMeta.title"
      :description="emptyMeta.description"
      action-label="Filmlere göz at"
      action-to="/filmler"
    />

    <div v-else class="library-page__grid" role="tabpanel">
      <article
        v-for="item in activeItems"
        :key="item.filmId"
        class="library-card"
      >
        <NuxtLink :to="`/filmler/${item.filmId}`" class="library-card__poster-link">
          <AppPosterImage
            :src="item.filmPosterUrl"
            :title="item.filmTitle"
            :year="item.filmYear"
            aspect-ratio="2 / 3"
          />
        </NuxtLink>

        <div class="library-card__body">
          <div class="library-card__top">
            <NuxtLink :to="`/filmler/${item.filmId}`" class="library-card__title">
              {{ item.filmTitle }}
            </NuxtLink>
            <span class="library-card__year">{{ item.filmYear }}</span>
          </div>

          <div class="library-card__meta">
            <AppRatingValue
              v-if="item.rating !== null"
              :value="item.rating"
              size="sm"
            />
            <AppBadge v-if="item.watched" tone="success" size="sm">
              İzlendi
            </AppBadge>
            <AppBadge v-if="item.liked" tone="priority" size="sm">
              Beğenildi
            </AppBadge>
          </div>

          <div class="library-card__actions">
            <AppButton
              v-if="activeTab === 'watchlist'"
              variant="secondary"
              size="compact"
              :disabled="busyId === item.filmId"
              @click="handleToggleWatched(item)"
            >
              <AppIcon name="check" :size="15" />
              <span>{{ item.watched ? 'İzlenmedi yap' : 'İzledim' }}</span>
            </AppButton>

            <AppButton
              v-if="activeTab === 'watched'"
              variant="secondary"
              size="compact"
              :disabled="busyId === item.filmId"
              @click="handleToggleLiked(item)"
            >
              <AppIcon name="heart" :size="15" />
              <span>{{ item.liked ? 'Beğeniyi kaldır' : 'Beğen' }}</span>
            </AppButton>

            <AppButton
              v-if="activeTab === 'watchlist'"
              variant="danger"
              size="compact"
              :disabled="busyId === item.filmId"
              @click="handleToggleWatchlist(item)"
            >
              <AppIcon name="trash" :size="15" />
              <span>Çıkar</span>
            </AppButton>

            <AppButton
              v-else-if="activeTab === 'watched'"
              variant="danger"
              size="compact"
              :disabled="busyId === item.filmId"
              @click="handleToggleWatched(item)"
            >
              <AppIcon name="trash" :size="15" />
              <span>Kaldır</span>
            </AppButton>

            <AppButton
              v-else
              variant="danger"
              size="compact"
              :disabled="busyId === item.filmId"
              @click="handleToggleLiked(item)"
            >
              <AppIcon name="trash" :size="15" />
              <span>Kaldır</span>
            </AppButton>
          </div>
        </div>
      </article>
    </div>
  </div>
</template>

<style scoped>
.library-page {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.library-page__header {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.library-page__subtitle {
  margin: 0;
  color: var(--muted);
  font-size: 14px;
  line-height: 1.5;
}

.library-page__tabs {
  display: inline-flex;
  flex-wrap: wrap;
  align-self: flex-start;
  gap: 4px;
  padding: 4px;
  border: 1px solid var(--line-subtle);
  border-radius: var(--radius-lg);
  background: var(--surface);
  max-width: 100%;
}

.library-page__tab {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: var(--touch-secondary);
  padding: 8px 14px;
  border: 1px solid transparent;
  border-radius: var(--radius-md);
  background: transparent;
  color: var(--text-soft);
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color var(--motion-fast), border-color var(--motion-fast), color var(--motion-fast);
}

.library-page__tab:hover {
  background: var(--surface-raised);
  color: var(--pearl);
}

.library-page__tab.is-active {
  border-color: rgba(var(--accent-rgb), 0.32);
  background: rgba(var(--accent-rgb), 0.16);
  color: var(--pearl);
  font-weight: 600;
}

.library-page__tab:focus-visible {
  outline: 2px solid var(--focus-ring);
  outline-offset: 2px;
}

.library-page__count {
  padding: 2px 7px;
  border-radius: var(--radius-pill);
  background: var(--surface-raised);
  color: var(--muted);
  font-size: 11px;
  font-variant-numeric: tabular-nums;
}

.library-page__tab.is-active .library-page__count {
  background: rgba(var(--accent-rgb), 0.25);
  color: var(--accent-soft);
}

.library-page__grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 16px;
}

.library-card {
  display: grid;
  grid-template-columns: 84px minmax(0, 1fr);
  gap: 14px;
  padding: 14px;
  border: 1px solid var(--line-subtle);
  border-radius: var(--radius-lg);
  background: var(--surface);
  box-shadow: var(--shadow-card);
  min-width: 0;
  transition: border-color var(--motion-fast), transform var(--motion-fast);
}

@media (hover: hover) and (pointer: fine) {
  .library-card:hover {
    border-color: var(--line-hover);
  }
}

.library-card__poster-link {
  display: block;
  border-radius: var(--radius-md);
}

.library-card__poster-link:focus-visible {
  outline: 2px solid var(--focus-ring);
  outline-offset: 2px;
}

.library-card__body {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 10px;
  min-width: 0;
}

.library-card__top {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.library-card__title {
  color: var(--pearl);
  font-family: var(--font-heading);
  font-size: 15px;
  font-weight: 600;
  line-height: 1.25;
  text-decoration: none;
  overflow-wrap: anywhere;
}

.library-card__title:hover {
  color: var(--accent-soft);
}

.library-card__year {
  color: var(--muted);
  font-size: 12px;
}

.library-card__meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
}

.library-card__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

@media (max-width: 480px) {
  .library-page__tabs {
    width: 100%;
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .library-page__tab {
    flex-direction: column;
    gap: 2px;
    padding: 8px 6px;
    font-size: 12px;
    text-align: center;
  }

  .library-card__actions :deep(.app-button) {
    flex: 1 1 auto;
  }
}

@media (prefers-reduced-motion: reduce) {
  .library-page__tab,
  .library-card {
    transition: none;
  }
}
</style>
