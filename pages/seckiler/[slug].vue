<script setup lang="ts">
import { computed } from 'vue'
import AppAlert from '~/components/atoms/AppAlert.vue'
import AppButton from '~/components/atoms/AppButton.vue'
import AppHeading from '~/components/atoms/AppHeading.vue'
import AppIcon from '~/components/atoms/AppIcon.vue'
import BreadcrumbNav from '~/components/molecules/BreadcrumbNav.vue'
import FilmGrid from '~/components/organisms/FilmGrid.vue'
import { useFilms } from '~/composables/useFilms'
import { useLibrary } from '~/composables/useLibrary'
import { useUiStore } from '~/stores/ui'
import type { BreadcrumbItem, CuratedCollection, FilmSummary } from '~/types'

const route = useRoute()
const filmsApi = useFilms()
const library = useLibrary()
const uiStore = useUiStore()

const slug = computed(() => {
  const raw = route.params.slug
  return Array.isArray(raw) ? raw[0] ?? '' : raw ?? ''
})

function extractStatusCode(err: unknown): number {
  if (typeof err === 'object' && err !== null) {
    if ('statusCode' in err) return Number((err as { statusCode?: unknown }).statusCode)
    if ('response' in err) return Number((err as { response?: { status?: unknown } }).response?.status)
  }
  return 500
}

const {
  data: curatedData,
  pending,
  error,
  refresh,
} = await useAsyncData(
  () => `curated-page-${slug.value}`,
  async () => {
    try {
      const [collection, allCollections] = await Promise.all([
        filmsApi.getCuratedBySlug(slug.value),
        filmsApi.getCuratedCollections().catch(() => [] as CuratedCollection[]),
      ])
      return { collection, allCollections }
    } catch (err: unknown) {
      if (extractStatusCode(err) === 404) {
        throw createError({
          statusCode: 404,
          statusMessage: 'Aradığınız seçki bulunamadı.',
          fatal: false,
        })
      }
      throw err
    }
  },
  {
    watch: [slug],
  },
)

if (error.value?.statusCode === 404) {
  throw createError({
    statusCode: 404,
    statusMessage: 'Aradığınız seçki bulunamadı.',
    fatal: false,
  })
}

const collection = computed(() => curatedData.value?.collection ?? null)
const films = computed<FilmSummary[]>(() => collection.value?.films ?? [])
const otherCollections = computed<CuratedCollection[]>(() =>
  (curatedData.value?.allCollections ?? []).filter((item) => item.slug !== slug.value),
)
const errorMessage = computed<string | null>(() => {
  if (!error.value || error.value.statusCode === 404) return null
  return error.value.message || 'Seçki yüklenirken bir hata oluştu.'
})

useSeoMeta({
  title: () =>
    collection.value ? `${collection.value.title} — filmkutusu` : 'Editoryal seçki — filmkutusu',
  description: () =>
    collection.value?.description || 'filmkutusu editoryal film seçkisini keşfet.',
  ogTitle: () =>
    collection.value ? `${collection.value.title} — filmkutusu` : 'Editoryal seçki — filmkutusu',
  ogDescription: () =>
    collection.value?.description || 'filmkutusu editoryal film seçkisini keşfet.',
  ogType: 'article',
})

const breadcrumbs = computed<BreadcrumbItem[]>(() => [
  { label: 'Ana sayfa', to: '/' },
  { label: 'Filmler', to: '/filmler' },
  { label: collection.value?.title ?? 'Seçki' },
])

const watchlistIds = computed<string[]>(() =>
  library.watchlist.value.map((item) => item.filmId),
)

const coverStyle = computed(() => {
  if (collection.value?.coverUrl) {
    return { backgroundImage: `url('${collection.value.coverUrl}')` }
  }
  return undefined
})

function handleQuickView(film: FilmSummary): void {
  uiStore.openModal('quick-view', { filmId: film.id })
}

async function handleToggleWatchlist(film: FilmSummary): Promise<void> {
  await library.toggleWatchlist(film)
}
</script>

<template>
  <div class="shell curated-page">
    <BreadcrumbNav :items="breadcrumbs" />

    <div v-if="errorMessage" class="curated-page__error">
      <AppAlert tone="error" title="Seçki yüklenemedi" :message="errorMessage" />
      <AppButton variant="secondary" @click="refresh">Tekrar dene</AppButton>
    </div>

    <template v-else>
      <header
        class="curated-hero"
        :style="{ '--curated-accent': collection?.accentColor || 'var(--accent)' }"
      >
        <div v-if="coverStyle" class="curated-hero__bg" :style="coverStyle" aria-hidden="true" />
        <div class="curated-hero__scrim" aria-hidden="true" />

        <div class="curated-hero__content">
          <AppHeading :level="1" visual-size="xl" eyebrow="Editoryal seçki">
            {{ collection?.title ?? 'Yükleniyor...' }}
          </AppHeading>
          <p v-if="collection?.subtitle" class="curated-hero__subtitle">
            {{ collection.subtitle }}
          </p>
          <p v-if="collection?.description" class="curated-hero__description">
            {{ collection.description }}
          </p>
          <div v-if="collection" class="curated-hero__meta">
            <span>Küratör: {{ collection.curator }}</span>
            <span>{{ films.length }} film</span>
          </div>
        </div>
      </header>

      <FilmGrid
        :films="films"
        :loading="pending"
        :error="errorMessage"
        :skeleton-count="8"
        show-actions
        show-genre
        :watchlist-ids="watchlistIds"
        empty-title="Bu seçkide henüz film yok"
        empty-description="Diğer seçkilere veya tüm filmlere göz atabilirsin."
        empty-action-label="Tüm filmleri gör"
        empty-action-to="/filmler"
        @retry="refresh"
        @quick-view="handleQuickView"
        @watchlist="handleToggleWatchlist"
      />

      <section v-if="otherCollections.length > 0" class="curated-others" aria-labelledby="other-curated-heading">
        <h2 id="other-curated-heading" class="curated-others__heading">Diğer seçkiler</h2>
        <div class="curated-others__grid">
          <NuxtLink
            v-for="item in otherCollections"
            :key="item.slug"
            :to="`/seckiler/${item.slug}`"
            class="curated-other-card"
          >
            <div class="curated-other-card__copy">
              <h3>{{ item.title }}</h3>
              <p>{{ item.subtitle }}</p>
            </div>
            <AppIcon name="arrow-up-right" :size="18" />
          </NuxtLink>
        </div>
      </section>
    </template>
  </div>
</template>

<style scoped>
.curated-page {
  display: flex;
  flex-direction: column;
  gap: 28px;
  padding-block: 36px 72px;
}

.curated-hero {
  position: relative;
  overflow: hidden;
  isolation: isolate;
  padding: 40px 32px;
  border: 1px solid var(--line);
  border-radius: var(--radius-lg);
  background: var(--surface);
}

.curated-hero__bg {
  position: absolute;
  inset: 0;
  background-position: center;
  background-size: cover;
  opacity: 0.3;
  z-index: -2;
}

.curated-hero__scrim {
  position: absolute;
  inset: 0;
  background: linear-gradient(120deg, rgba(18, 17, 16, 0.94) 0%, rgba(18, 17, 16, 0.72) 100%);
  z-index: -1;
}

.curated-hero__content {
  display: flex;
  flex-direction: column;
  gap: 12px;
  max-width: 740px;
}

.curated-hero__subtitle {
  margin: 0;
  color: var(--accent-soft);
  font-size: 16px;
  font-weight: 500;
}

.curated-hero__description {
  margin: 0;
  color: var(--text-soft);
  font-size: 15px;
  line-height: 1.7;
}

.curated-hero__meta {
  display: flex;
  flex-wrap: wrap;
  gap: 12px 20px;
  padding-top: 8px;
  color: var(--muted);
  font-size: 13px;
}

.curated-page__error {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 14px;
}

.curated-others {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding-top: 12px;
  border-top: 1px solid var(--line);
}

.curated-others__heading {
  margin: 0;
  font-size: clamp(20px, 2.4vw, 26px);
}

.curated-others__grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 14px;
}

.curated-other-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 20px;
  border: 1px solid var(--line);
  border-radius: var(--radius-lg);
  background: var(--surface);
  color: var(--pearl);
}

.curated-other-card:hover {
  border-color: var(--muted);
  background: var(--surface-raised);
}

.curated-other-card__copy {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.curated-other-card__copy h3 {
  margin: 0;
  font-size: 16px;
}

.curated-other-card__copy p {
  margin: 0;
  color: var(--muted);
  font-size: 13px;
  line-height: 1.5;
}

@media (max-width: 600px) {
  .curated-hero {
    padding: 24px 20px;
  }
}
</style>
