<script setup lang="ts">
import { computed } from 'vue'
import AppButton from '~/components/atoms/AppButton.vue'
import AppIcon from '~/components/atoms/AppIcon.vue'
import GenreCard from '~/components/molecules/GenreCard.vue'
import FilmGrid from '~/components/organisms/FilmGrid.vue'
import HeroBanner from '~/components/organisms/HeroBanner.vue'
import ReviewsSection from '~/components/organisms/ReviewsSection.vue'
import { useAuth } from '~/composables/useAuth'
import { useFilms } from '~/composables/useFilms'
import { useLibrary } from '~/composables/useLibrary'
import { useUiStore } from '~/stores/ui'
import type { Banner, FilmSummary, Genre } from '~/types'

const filmsApi = useFilms()
const auth = useAuth()
const library = useLibrary()
const uiStore = useUiStore()

useSeoMeta({
  title: 'filmkutusu — İzlediğin filmleri biriktir',
  description:
    'Film keşfet, puanla, yorum yaz, izleme listeni ve sinema günlüğünü filmkutusu ile düzenle.',
  ogTitle: 'filmkutusu — İzlediğin filmleri biriktir',
  ogDescription:
    'Film keşfet, puanla, yorum yaz, izleme listeni ve sinema günlüğünü filmkutusu ile düzenle.',
  ogType: 'website',
})

const {
  data: homeData,
  pending,
  error,
  refresh,
} = await useAsyncData('home-page-data', async () => {
  const [featured, genres, banners, wallPage] = await Promise.all([
    filmsApi.getFeaturedFilms(5),
    filmsApi.getGenres(),
    filmsApi.getBanners(),
    filmsApi.getFilms({ sort: 'popular', pageSize: 18 }),
  ])
  return { featured, genres, banners, wallFilms: wallPage.items }
})

const heroBanner = computed<Banner | null>(() => {
  const banners = homeData.value?.banners ?? []
  return banners.find((item) => item.placement === 'hero') ?? banners[0] ?? null
})

const featuredFilms = computed<FilmSummary[]>(() => homeData.value?.featured ?? [])
const allGenres = computed<Genre[]>(() => homeData.value?.genres ?? [])
const wallFilms = computed<FilmSummary[]>(() => homeData.value?.wallFilms ?? [])

const homeGenres = computed<Genre[]>(() => {
  const all = allGenres.value
  const picked = all.filter((item) => item.featuredOnHome)
  const source = picked.length >= 4 ? picked : all
  return source.slice(0, 4)
})

const watchlistIds = computed<string[]>(() =>
  library.watchlist.value.map((item) => item.filmId),
)

const errorMessage = computed<string | null>(() => {
  if (!error.value) return null
  return error.value.message || 'Ana sayfa verileri yüklenirken bir hata oluştu.'
})

const showJoinBanner = computed(() => auth.initialized.value && !auth.isAuthenticated.value)

function handleQuickView(film: FilmSummary): void {
  uiStore.openModal('quick-view', { filmId: film.id })
}

async function handleToggleWatchlist(film: FilmSummary): Promise<void> {
  await library.toggleWatchlist(film)
}
</script>

<template>
  <div class="home-page">
    <HeroBanner :banner="heroBanner" :films="wallFilms" :genres="allGenres" />

    <div class="shell home-content">
      <section id="secim" class="home-selection" aria-labelledby="selection-heading">
        <div class="section-heading">
          <h2 id="selection-heading">İzlemeye değer</h2>
          <NuxtLink class="text-link" to="/filmler">
            <span>Tüm filmler</span>
            <AppIcon name="arrow-right" :size="16" />
          </NuxtLink>
        </div>

        <FilmGrid
          :films="featuredFilms"
          :loading="pending"
          :error="errorMessage"
          variant="bento"
          show-actions
          :watchlist-ids="watchlistIds"
          empty-title="Henüz öne çıkan film yok"
          empty-description="Kataloğa göz atarak izlemek istediğin filmleri keşfedebilirsin."
          empty-action-label="Tüm filmlere git"
          empty-action-to="/filmler"
          @retry="refresh"
          @quick-view="handleQuickView"
          @watchlist="handleToggleWatchlist"
        />
      </section>

      <section class="home-reviews" aria-labelledby="reviews-heading">
        <div class="section-heading">
          <h2 id="reviews-heading">İzleyenlerin gözünden</h2>
          <NuxtLink class="text-link" to="/yorumlar">
            <span>Yorumları keşfet</span>
            <AppIcon name="arrow-right" :size="16" />
          </NuxtLink>
        </div>

        <ReviewsSection compact :max-items="4" />
      </section>

      <section class="genre-section" aria-labelledby="genre-heading">
        <div class="section-heading">
          <h2 id="genre-heading">Bu akşam ne izleyelim?</h2>
        </div>

        <div v-if="homeGenres.length > 0" class="genre-cards">
          <GenreCard
            v-for="(genre, index) in homeGenres"
            :key="genre.slug"
            :genre="genre"
            :size="index === 0 || index === homeGenres.length - 1 ? 'wide' : 'default'"
          />
        </div>
        <p v-else class="genre-section__empty">
          Henüz tür seçkisi yüklenmedi.
        </p>
      </section>

      <section v-if="showJoinBanner" class="join-banner" aria-labelledby="join-heading">
        <div class="join-banner__copy">
          <h2 id="join-heading">Film arşivin burada başlasın.</h2>
          <p class="join-banner__subtitle">
            İzlediğin filmleri puanla, kişisel listelerini oluştur ve sinema günlüğünü düzenli tut.
          </p>
        </div>
        <AppButton to="/kayit" variant="primary" size="large">
          <span>Hesap oluştur</span>
          <AppIcon name="arrow-up-right" :size="18" />
        </AppButton>
        <p class="join-signin">
          Zaten bir hesabın var mı?
          <NuxtLink to="/giris" class="join-signin__link">Giriş yap</NuxtLink>
        </p>
      </section>
    </div>
  </div>
</template>

<style scoped>
.home-page {
  min-width: 0;
}

.home-content {
  display: grid;
  grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr);
  gap: 24px;
  padding-block: 64px 56px;
}

.home-content > section {
  min-width: 0;
  margin: 0;
}

.home-selection {
  grid-column: 1 / -1;
  padding-bottom: 24px;
}

.section-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 24px;
}

.section-heading h2 {
  margin: 0;
  font-size: clamp(24px, 3vw, 32px);
}

.section-heading .text-link {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: var(--touch-secondary);
  font-size: 13px;
}

.home-reviews,
.genre-section {
  display: flex;
  flex-direction: column;
  align-self: stretch;
  padding: 28px;
  background: var(--surface);
  border: 1px solid var(--line-subtle);
  border-radius: 20px;
  box-shadow: var(--shadow-card);
}

.genre-cards {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

.genre-cards > :deep(.genre-card) {
  min-height: 190px;
  border-radius: var(--radius-lg);
}

.genre-cards > :deep(.genre-card:first-child),
.genre-cards > :deep(.genre-card:last-child) {
  grid-column: 1 / -1;
  min-height: 235px;
}

.genre-section__empty {
  margin: 0;
  color: var(--muted);
  font-size: 14px;
}

.join-banner {
  position: relative;
  grid-column: 1 / -1;
  margin-top: 8px;
  padding: 48px 32px;
  border: 1px solid var(--line-subtle);
  border-top-color: rgba(var(--accent-soft-rgb), 0.35);
  border-radius: 20px;
  background:
    radial-gradient(ellipse 68% 90% at 50% 0%, rgba(var(--accent-rgb), 0.16), transparent 68%),
    linear-gradient(180deg, var(--surface-raised) 0%, var(--surface) 100%);
  box-shadow: var(--shadow-card);
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 20px;
  overflow: hidden;
}

.join-banner__copy {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  max-width: 560px;
}

.join-banner h2 {
  margin: 0;
  font-size: clamp(26px, 3.2vw, 36px);
  color: var(--pearl);
}

.join-banner__subtitle {
  margin: 0;
  color: var(--text-soft);
  font-size: 15px;
  line-height: 1.6;
}

.join-signin {
  margin: 0;
  color: var(--muted);
  font-size: 14px;
}

.join-signin__link {
  display: inline-flex;
  align-items: center;
  min-height: var(--touch-secondary);
  padding: 0 6px;
  color: var(--accent-soft);
  font-weight: 600;
  text-decoration: underline;
  text-underline-offset: 4px;
}

@media (hover: hover) and (pointer: fine) {
  .join-signin__link:hover {
    color: var(--pearl);
  }
}

@media (max-width: 900px) {
  .home-content {
    grid-template-columns: 1fr;
    gap: 24px;
  }

  .home-reviews,
  .genre-section {
    padding: 24px;
  }
}

@media (max-width: 600px) {
  .home-content {
    padding-block: 40px 36px;
    gap: 20px;
  }

  .home-reviews,
  .genre-section {
    padding: 18px;
    border-radius: 16px;
  }

  .genre-cards > :deep(.genre-card:first-child),
  .genre-cards > :deep(.genre-card:last-child) {
    min-height: 200px;
  }

  .genre-cards > :deep(.genre-card) {
    min-height: 180px;
  }

  .join-banner {
    padding: 36px 20px;
  }
}

@media (max-width: 420px) {
  .genre-cards {
    grid-template-columns: 1fr;
  }
}
</style>
