<script setup lang="ts">
import { computed, ref } from 'vue'
import AppAvatar from '~/components/atoms/AppAvatar.vue'
import AppIcon from '~/components/atoms/AppIcon.vue'
import { useAuthStore } from '~/stores/auth'
import type { Banner, FilmSummary, Genre } from '~/types'

interface WallFilm {
  key: string
  title: string
  meta: string
  posterUrl: string | null
  variant: string
}

interface ActivityItem {
  user: string
  film: string
  rating: string
}

const props = withDefaults(
  defineProps<{
    banner?: Banner | null
    films?: FilmSummary[]
    genres?: Genre[]
  }>(),
  {
    banner: null,
    films: () => [],
    genres: () => [],
  },
)

const authStore = useAuthStore()

// Ilk render ve SSR hidrasyonu icin sabit projektör koordinatlari.
const pointerX = ref('30%')
const pointerY = ref('40%')
const spoilerRevealed = ref(false)
const failedPosters = ref<Record<string, boolean>>({})

const primaryTo = computed(() => {
  if (authStore.isAuthenticated) return '/hesabim/kutum'
  return props.banner?.ctaTo || '/kayit'
})

const primaryLabel = computed(() => {
  if (authStore.isAuthenticated) return 'Film kutuma git'
  return props.banner?.ctaLabel || 'Kendi filmkutunu oluştur'
})

const secondaryTo = computed(() => props.banner?.secondaryTo || '/filmler')
const secondaryLabel = computed(() => props.banner?.secondaryLabel || 'Önce filmlere göz at')

const baseFilms: ReadonlyArray<{ title: string; meta: string }> = [
  { title: 'Dune', meta: '2024 · Bilim kurgu' },
  { title: 'Parasite', meta: '2019 · Gerilim' },
  { title: 'Her', meta: '2013 · Dram' },
  { title: 'Oppenheimer', meta: '2023 · Biyografi' },
  { title: 'Whiplash', meta: '2014 · Müzikal' },
  { title: 'Blade Runner', meta: '1982 · Neo-noir' },
  { title: 'Kış Uykusu', meta: '2014 · Dram' },
  { title: 'La La Land', meta: '2016 · Müzikal' },
  { title: 'Arrival', meta: '2016 · Bilim kurgu' },
  { title: 'Drive', meta: '2011 · Suç' },
  { title: 'Amélie', meta: '2001 · Komedi' },
  { title: 'Past Lives', meta: '2023 · Romantik' },
]

const genreNameMap = computed<Map<string, string>>(() => {
  const map = new Map<string, string>()
  for (const genre of props.genres) {
    map.set(genre.slug, genre.name)
  }
  return map
})

function formatWallMeta(film: FilmSummary): string {
  const firstGenre = film.genres[0]
  const genreLabel = firstGenre ? (genreNameMap.value.get(firstGenre) ?? firstGenre) : ''
  return genreLabel ? `${film.year} · ${genreLabel}` : String(film.year)
}

function formatShortRating(rating: number): string {
  return rating.toFixed(1).replace('.', ',')
}

const posterFilms = computed<FilmSummary[]>(() =>
  props.films.filter((film) => Boolean(film.posterUrl)),
)

const wallColumns = computed<WallFilm[][]>(() => {
  const real = posterFilms.value
  if (real.length >= 6) {
    return [0, 1, 2].map((colIndex) => {
      const picked: FilmSummary[] = []
      for (let i = 0; i < 6; i += 1) {
        const film = real[(colIndex * 6 + i) % real.length]
        if (film) picked.push(film)
      }
      return [...picked, ...picked].map((film, itemIndex) => ({
        key: `${colIndex}-${itemIndex}-${film.id}`,
        title: film.title,
        meta: formatWallMeta(film),
        posterUrl: film.posterUrl,
        variant: `p${((itemIndex + colIndex * 2) % 6) + 1}`,
      }))
    })
  }

  return [0, 1, 2].map((colIndex) => {
    const firstSlice = baseFilms.slice(colIndex * 4, colIndex * 4 + 4)
    const nextStart = ((colIndex + 1) % 3) * 4
    const secondSlice = baseFilms.slice(nextStart, nextStart + 2)
    const set = [...firstSlice, ...secondSlice]
    return [...set, ...set].map((film, itemIndex) => ({
      key: `fallback-${colIndex}-${itemIndex}-${film.title}`,
      title: film.title,
      meta: film.meta,
      posterUrl: null,
      variant: `p${((itemIndex + colIndex * 2) % 6) + 1}`,
    }))
  })
})

const sampleAvatars: ReadonlyArray<{ name: string; color: string }> = [
  { name: 'ayse.yilmaz', color: '#FF7854' },
  { name: 'mert.kaya', color: '#2B6E68' },
  { name: 'zeynep.demir', color: '#FFD27A' },
  { name: 'can.ozkan', color: '#5B4B9E' },
]

const sampleNames = ['Mert', 'Zeynep', 'Can', 'Elif', 'Deniz', 'Burak']

const featuredRatingCard = computed(() => {
  const film = posterFilms.value[0] ?? props.films[0]
  if (!film) {
    return {
      user: 'Ayşe',
      title: 'Dune: Part Two',
      rating: '4,5',
    }
  }
  return {
    user: 'Ayşe',
    title: film.title,
    rating: formatShortRating(film.rating),
  }
})

const fallbackActivities: ReadonlyArray<ActivityItem> = [
  { user: 'Mert', film: 'Past Lives', rating: '4,5' },
  { user: 'Zeynep', film: 'Kış Uykusu', rating: '5' },
  { user: 'Can', film: 'Drive', rating: '4' },
  { user: 'Elif', film: 'Her', rating: '4,5' },
  { user: 'Deniz', film: 'Arrival', rating: '5' },
  { user: 'Burak', film: 'Whiplash', rating: '4,5' },
]

const tickerItems = computed<ActivityItem[]>(() => {
  const source = props.films.length >= 6
    ? props.films.slice(0, 6).map((film, index) => ({
        user: sampleNames[index % sampleNames.length] ?? 'Mert',
        film: film.title,
        rating: formatShortRating(film.rating),
      }))
    : [...fallbackActivities]
  return [...source, ...source]
})

function markPosterFailed(key: string): void {
  failedPosters.value = {
    ...failedPosters.value,
    [key]: true,
  }
}

function hasVisiblePoster(film: WallFilm): boolean {
  return Boolean(film.posterUrl) && !failedPosters.value[film.key]
}

const heroStyle = computed(() => ({
  '--mx': pointerX.value,
  '--my': pointerY.value,
}))

function handlePointerMove(event: PointerEvent): void {
  const target = event.currentTarget as HTMLElement | null
  if (!target) return
  const rect = target.getBoundingClientRect()
  pointerX.value = `${Math.round(event.clientX - rect.left)}px`
  pointerY.value = `${Math.round(event.clientY - rect.top)}px`
}

function toggleSpoiler(): void {
  spoilerRevealed.value = !spoilerRevealed.value
}
</script>

<template>
  <section
    class="hero-banner"
    :class="{ 'has-header': authStore.isAuthenticated }"
    :style="heroStyle"
    aria-labelledby="hero-heading"
    @pointermove="handlePointerMove"
  >
    <div class="hero-banner__grain" aria-hidden="true" />

    <div class="hero-banner__inner">
      <div class="hero-banner__copy">
        <h1 id="hero-heading" class="hero-banner__title">
          <span class="hero-banner__line"><span>İzlediğin her</span></span>
          <span class="hero-banner__line">
            <span>
              filmi
              <span class="hero-banner__rot">
                <b>puanla.</b>
                <b>yorumla.</b>
                <b>listele.</b>
              </span>
            </span>
          </span>
          <span class="hero-banner__line">
            <span class="hero-banner__outline">Hikâyeni yaz.</span>
          </span>
        </h1>

        <p class="hero-banner__lead">
          Kişisel sinema günlüğün: puanla, spoiler'sız yorumla, izleme listeni ve özel seçkilerini tek yerde topla.
        </p>

        <div class="hero-banner__cta">
          <NuxtLink :to="primaryTo" class="hero-banner__btn-primary">
            {{ primaryLabel }}
          </NuxtLink>

          <NuxtLink :to="secondaryTo" class="hero-banner__btn-ghost">
            <span>{{ secondaryLabel }}</span>
            <AppIcon name="arrow-right" :size="18" class="hero-banner__arr" />
          </NuxtLink>
        </div>

        <div class="hero-banner__proof">
          <div class="hero-banner__avatars" aria-hidden="true">
            <AppAvatar
              v-for="avatar in sampleAvatars"
              :key="avatar.name"
              :name="avatar.name"
              :color="avatar.color"
              size="sm"
            />
          </div>
          <small>
            <strong>12.400+ yorum</strong> ve <strong>3.100 liste</strong><br>
            sinemaseverler tarafından yazıldı
          </small>
        </div>
      </div>

      <div class="hero-banner__wall-wrap">
        <div class="hero-banner__float hero-banner__f1" aria-hidden="true">
          <div class="hero-banner__stars">
            <AppIcon name="star" :size="15" />
            <AppIcon name="star" :size="15" />
            <AppIcon name="star" :size="15" />
            <AppIcon name="star" :size="15" />
            <AppIcon name="star" :size="15" class="is-dim" />
            <span class="hero-banner__score">{{ featuredRatingCard.rating }}</span>
          </div>
          <small>{{ featuredRatingCard.user }}, <b>{{ featuredRatingCard.title }}</b> filmini puanladı</small>
        </div>

        <div class="hero-banner__float hero-banner__f2">
          <div class="hero-banner__spoiler-head">
            <b>Spoiler içerir</b>
            <span class="hero-banner__tag">gizli</span>
          </div>
          <button
            type="button"
            class="hero-banner__spoiler-btn"
            :class="{ 'is-revealed': spoilerRevealed }"
            :aria-expanded="spoilerRevealed ? 'true' : 'false'"
            @click="toggleSpoiler"
          >
            Sondaki o sahne tüm filmi baştan düşünmemi sağladı...
          </button>
          <small>Üzerine gelerek veya tıklayarak göster</small>
        </div>

        <div class="hero-banner__wall" aria-hidden="true">
          <div class="hero-banner__wall-in">
            <div
              v-for="(column, colIndex) in wallColumns"
              :key="`col-${colIndex}`"
              class="hero-banner__col"
            >
              <div
                v-for="film in column"
                :key="film.key"
                class="hero-banner__poster"
                :class="[film.variant, { 'has-image': hasVisiblePoster(film) }]"
              >
                <img
                  v-if="hasVisiblePoster(film)"
                  :src="film.posterUrl ?? undefined"
                  alt=""
                  class="hero-banner__poster-img"
                  loading="eager"
                  decoding="async"
                  @error="markPosterFailed(film.key)"
                >
                <span v-if="hasVisiblePoster(film)" class="hero-banner__poster-scrim" aria-hidden="true" />
                <h3>{{ film.title }}</h3>
                <p>{{ film.meta }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="hero-banner__ticker" aria-hidden="true">
      <div class="hero-banner__ticker-track">
        <span
          v-for="(activity, index) in tickerItems"
          :key="`tk-${index}-${activity.user}-${activity.film}`"
          class="hero-banner__ticker-item"
        >
          <b>{{ activity.user }}</b> {{ activity.film }} izledi
          <em class="hero-banner__ticker-rating">
            <AppIcon name="star" :size="13" />
            <span>{{ activity.rating }}</span>
          </em>
        </span>
      </div>
    </div>
  </section>
</template>

<style scoped>
.hero-banner {
  --hero-ease: cubic-bezier(0.2, 0.8, 0.2, 1);
  position: relative;
  min-height: 100svh;
  display: flex;
  align-items: center;
  padding: clamp(24px, 4svh, 44px) clamp(20px, 5vw, 88px) clamp(76px, 9svh, 96px);
  overflow: hidden;
  isolation: isolate;
  background: var(--ink);
}

.hero-banner.has-header {
  padding-top: clamp(92px, 11svh, 112px);
  padding-bottom: clamp(64px, 8svh, 80px);
}

.hero-banner:not(.has-header) .hero-banner__copy {
  padding-bottom: clamp(8px, 2svh, 20px);
}

.hero-banner:not(.has-header) .hero-banner__wall-wrap {
  height: min(680px, 82svh);
}

/* Fareyi takip eden radyal projektor isigi */
.hero-banner::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  background:
    radial-gradient(600px circle at var(--mx, 30%) var(--my, 40%), rgba(255, 120, 84, 0.13), transparent 60%),
    radial-gradient(900px 500px at 85% 110%, rgba(188, 61, 58, 0.25), transparent 70%);
}

/* Analog film grain dokusu */
.hero-banner__grain {
  position: absolute;
  inset: -50%;
  z-index: 4;
  pointer-events: none;
  opacity: 0.06;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
  animation: hero-grain 1s steps(6) infinite;
}

@keyframes hero-grain {
  0% {
    transform: translate(0, 0);
  }
  33% {
    transform: translate(-3%, 2%);
  }
  66% {
    transform: translate(2%, -3%);
  }
  100% {
    transform: translate(0, 0);
  }
}

.hero-banner__inner {
  position: relative;
  z-index: 2;
  width: 100%;
  display: grid;
  grid-template-columns: minmax(0, 1.05fr) minmax(0, 1fr);
  align-items: center;
  gap: 40px;
}

.hero-banner__copy {
  min-width: 0;
}

.hero-banner__title {
  margin: 0;
  color: var(--pearl);
  font-family: var(--font-heading);
  font-weight: 800;
  font-size: clamp(32px, min(4.8vw, 6.8svh), 78px);
  line-height: 0.96;
  letter-spacing: -0.035em;
}

.hero-banner__line {
  display: block;
  overflow: hidden;
  padding-bottom: 0.08em;
}

.hero-banner__line > span {
  display: inline-block;
  transform: translateY(110%);
  animation: hero-up 0.65s var(--hero-ease) forwards;
}

.hero-banner__line:nth-child(2) > span {
  animation-delay: 0.08s;
}

.hero-banner__line:nth-child(3) > span {
  animation-delay: 0.16s;
}

@keyframes hero-up {
  to {
    transform: none;
  }
}

.hero-banner__rot {
  display: inline-grid;
  vertical-align: bottom;
  height: 1.02em;
  overflow: hidden;
}

.hero-banner__rot b {
  grid-area: 1 / 1;
  font-weight: 800;
  color: var(--accent);
  opacity: 0;
  animation: hero-rot 9s infinite;
}

.hero-banner__rot b:nth-child(2) {
  animation-delay: 3s;
}

.hero-banner__rot b:nth-child(3) {
  animation-delay: 6s;
}

@keyframes hero-rot {
  0% {
    transform: translateY(100%);
    opacity: 0;
  }
  4%,
  30% {
    transform: none;
    opacity: 1;
  }
  34%,
  100% {
    transform: translateY(-100%);
    opacity: 0;
  }
}

.hero-banner__outline {
  color: transparent;
  -webkit-text-stroke: 1.5px rgba(255, 247, 237, 0.55);
}

.hero-banner__lead {
  max-width: 470px;
  margin: clamp(16px, 2.4svh, 24px) 0 clamp(20px, 3svh, 28px);
  color: var(--muted);
  font-size: clamp(14px, 1.3vw, 16px);
  line-height: 1.55;
  opacity: 0;
  animation: hero-fade 0.55s 0.18s forwards;
}

.hero-banner__cta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  opacity: 0;
  animation: hero-fade 0.55s 0.26s forwards;
}

@keyframes hero-fade {
  from {
    opacity: 0;
    transform: translateY(12px);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

.hero-banner__btn-primary,
.hero-banner__btn-ghost {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  min-height: var(--touch-primary);
  padding: 0 24px;
  border-radius: 14px;
  font-size: 15px;
  font-weight: 600;
  transition: transform 0.3s var(--hero-ease), box-shadow 0.3s, color 0.2s;
}

.hero-banner__btn-primary {
  background: var(--accent);
  color: #1a0f0b;
  box-shadow: 0 10px 40px -10px rgba(255, 120, 84, 0.7);
}

.hero-banner__btn-ghost {
  color: var(--pearl);
}

.hero-banner__arr {
  transition: transform 0.3s var(--hero-ease);
}

@media (hover: hover) and (pointer: fine) {
  .hero-banner__btn-primary:hover {
    transform: translateY(-2px);
    box-shadow: 0 18px 50px -10px rgba(255, 120, 84, 0.9);
  }

  .hero-banner__btn-ghost:hover {
    color: var(--accent-soft);
  }

  .hero-banner__btn-ghost:hover .hero-banner__arr {
    transform: translateX(4px);
  }
}

.hero-banner__proof {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-top: clamp(20px, 3.2svh, 34px);
  opacity: 0;
  animation: hero-fade 0.55s 0.36s forwards;
}

.hero-banner__avatars {
  display: flex;
  flex-shrink: 0;
}

.hero-banner__avatars :deep(.app-avatar) {
  width: 36px;
  height: 36px;
  font-size: 12px;
  font-weight: 700;
  border: 2px solid var(--ink);
  margin-left: -10px;
}

.hero-banner__avatars :deep(.app-avatar:first-child) {
  margin-left: 0;
}

.hero-banner__proof small {
  font-size: 13px;
  color: var(--muted);
  line-height: 1.45;
}

.hero-banner__proof strong {
  color: var(--pearl);
  font-weight: 600;
}

/* Sag sutun: 3B egik afis duvari ve yuzen kartlar */
.hero-banner__wall-wrap {
  position: relative;
  height: min(620px, 74svh);
  min-width: 0;
}

.hero-banner__wall {
  position: relative;
  width: 100%;
  height: 100%;
  perspective: 1400px;
  overflow: hidden;
  mask-image: linear-gradient(180deg, transparent, #000 14%, #000 86%, transparent);
  -webkit-mask-image: linear-gradient(180deg, transparent, #000 14%, #000 86%, transparent);
}

.hero-banner__wall-in {
  position: absolute;
  inset: -20% -10%;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 18px;
  transform: rotateX(18deg) rotateZ(-12deg) rotateY(-14deg);
  transform-style: preserve-3d;
}

.hero-banner__col {
  display: flex;
  flex-direction: column;
  gap: 18px;
  animation: hero-scroll 38s linear infinite;
}

.hero-banner__col:nth-child(2) {
  animation-direction: reverse;
  animation-duration: 46s;
}

.hero-banner__col:nth-child(3) {
  animation-duration: 42s;
}

@keyframes hero-scroll {
  to {
    transform: translateY(-50%);
  }
}

.hero-banner__wall-wrap:hover .hero-banner__col {
  animation-play-state: paused;
}

.hero-banner__poster {
  position: relative;
  aspect-ratio: 2 / 3;
  border-radius: 14px;
  overflow: hidden;
  padding: 16px;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  box-shadow:
    0 30px 60px -20px rgba(0, 0, 0, 0.8),
    inset 0 0 0 1px rgba(255, 247, 237, 0.08);
  transition: transform 0.5s var(--hero-ease);
}

.hero-banner__poster:hover {
  transform: translateZ(40px) scale(1.04);
}

.hero-banner__poster h3 {
  position: relative;
  z-index: 1;
  margin: 0;
  color: var(--pearl);
  font-family: var(--font-heading);
  font-weight: 800;
  font-size: 20px;
  line-height: 1;
  letter-spacing: -0.02em;
}

.hero-banner__poster p {
  position: relative;
  z-index: 1;
  margin: 6px 0 0;
  font-size: 11px;
  color: rgba(255, 247, 237, 0.72);
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.hero-banner__poster-img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  z-index: 0;
}

.hero-banner__poster-scrim {
  position: absolute;
  inset: 0;
  z-index: 0;
  background: linear-gradient(
    180deg,
    rgba(18, 17, 16, 0.08) 0%,
    rgba(18, 17, 16, 0.35) 52%,
    rgba(18, 17, 16, 0.92) 100%
  );
  pointer-events: none;
}

.hero-banner__poster.has-image h3 {
  color: var(--pearl);
  text-shadow: 0 2px 12px rgba(0, 0, 0, 0.65);
}

.hero-banner__poster.has-image p {
  color: rgba(255, 247, 237, 0.85);
}

.p1 {
  background:
    radial-gradient(circle at 70% 20%, var(--accent), transparent 50%),
    linear-gradient(160deg, #3a1a14, var(--ink));
}

.p2 {
  background: linear-gradient(180deg, var(--rating) 0 40%, var(--priority) 40% 70%, var(--surface) 70%);
}

.p3 {
  background: repeating-linear-gradient(90deg, var(--surface) 0 14px, var(--surface-raised) 14px 28px);
}

.p4 {
  background: radial-gradient(circle at 50% 35%, var(--pearl) 0 18%, var(--priority) 19% 40%, var(--ink) 41%);
}

.p5 {
  background: conic-gradient(from 200deg at 30% 70%, var(--accent), var(--ink), var(--priority), var(--accent));
}

.p6 {
  background: linear-gradient(135deg, var(--surface-raised) 50%, var(--accent) 50%);
}

.p2:not(.has-image) h3,
.p6:not(.has-image) h3 {
  color: var(--ink);
}

.p2:not(.has-image) p,
.p6:not(.has-image) p {
  color: rgba(18, 17, 16, 0.72);
}

/* Yuzen etkilesim kartlari */
.hero-banner__float {
  position: absolute;
  z-index: 5;
  padding: 14px 16px;
  border-radius: 16px;
  background: rgba(39, 35, 33, 0.76);
  backdrop-filter: blur(16px) saturate(140%);
  border: 1px solid rgba(255, 247, 237, 0.12);
  box-shadow: 0 20px 50px -15px rgba(0, 0, 0, 0.7);
  font-size: 13px;
  color: var(--pearl);
  animation: hero-bob 6s ease-in-out infinite;
}

.hero-banner__f1 {
  left: -4%;
  top: 16%;
}

.hero-banner__f2 {
  right: 2%;
  bottom: 14%;
  max-width: 260px;
  animation-delay: -3s;
}

@keyframes hero-bob {
  50% {
    transform: translateY(-10px);
  }
}

.hero-banner__stars {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  color: var(--rating);
}

.hero-banner__stars .is-dim {
  opacity: 0.25;
}

.hero-banner__score {
  margin-left: 6px;
  font-weight: 600;
  color: var(--rating);
}

.hero-banner__float small {
  display: block;
  color: var(--muted);
  font-size: 11px;
  margin-top: 6px;
}

.hero-banner__f1 b {
  color: var(--pearl);
}

.hero-banner__spoiler-head {
  display: flex;
  align-items: center;
  gap: 8px;
}

.hero-banner__tag {
  display: inline-block;
  font-size: 10px;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: var(--radius-pill);
  background: var(--priority);
  color: var(--pearl);
}

.hero-banner__spoiler-btn {
  display: block;
  width: 100%;
  margin-top: 8px;
  padding: 4px 0;
  border: 0;
  background: transparent;
  color: var(--pearl);
  font: inherit;
  font-size: 13px;
  line-height: 1.45;
  text-align: left;
  cursor: pointer;
  filter: blur(5px);
  transition: filter 0.3s ease;
}

.hero-banner__spoiler-btn:hover,
.hero-banner__spoiler-btn:focus-visible,
.hero-banner__spoiler-btn.is-revealed {
  filter: none;
}

.hero-banner__spoiler-btn:focus-visible {
  outline: 2px solid var(--focus-ring);
  outline-offset: 4px;
  border-radius: var(--radius-xs);
}

/* Alt canli aktivite bandi */
.hero-banner__ticker {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 3;
  border-top: 1px solid rgba(255, 247, 237, 0.08);
  padding: 14px 0;
  overflow: hidden;
  background: linear-gradient(90deg, var(--ink), transparent 10%, transparent 90%, var(--ink));
}

.hero-banner__ticker-track {
  display: flex;
  gap: 48px;
  width: max-content;
  font-size: 13px;
  color: var(--muted);
  animation: hero-tk 40s linear infinite;
}

.hero-banner__ticker-item {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  white-space: nowrap;
}

.hero-banner__ticker-item b {
  color: var(--pearl);
  font-weight: 500;
}

.hero-banner__ticker-rating {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  color: var(--rating);
  font-style: normal;
  font-weight: 500;
}

@keyframes hero-tk {
  to {
    transform: translateX(-50%);
  }
}

@media (max-width: 960px) {
  .hero-banner {
    min-height: auto;
    padding-top: 36px;
    padding-bottom: 84px;
  }

  .hero-banner.has-header {
    padding-top: 96px;
  }

  .hero-banner:not(.has-header) .hero-banner__copy {
    padding-bottom: 0;
  }

  .hero-banner__inner {
    grid-template-columns: 1fr;
    gap: 28px;
  }

  .hero-banner__wall-wrap,
  .hero-banner:not(.has-header) .hero-banner__wall-wrap {
    height: 360px;
  }

  .hero-banner__f1 {
    left: 12px;
    top: 10%;
  }

  .hero-banner__f2 {
    right: 12px;
    bottom: 8%;
  }
}

@media (max-width: 600px) {
  .hero-banner {
    padding: 28px 18px 76px;
  }

  .hero-banner.has-header {
    padding-top: 92px;
  }

  .hero-banner__title {
    font-size: clamp(28px, 8.2vw, 44px);
    line-height: 1;
  }

  .hero-banner__lead {
    margin: 14px 0 20px;
    font-size: 14px;
  }

  .hero-banner__cta {
    flex-direction: column;
    align-items: stretch;
    gap: 10px;
  }

  .hero-banner__wall-wrap,
  .hero-banner:not(.has-header) .hero-banner__wall-wrap {
    height: 320px;
  }

  .hero-banner__f1 {
    left: 8px;
    top: 8%;
    max-width: calc(100% - 16px);
    padding: 10px 12px;
  }

  .hero-banner__f2 {
    right: 8px;
    bottom: 8%;
    max-width: calc(100% - 16px);
    padding: 10px 12px;
  }

  .hero-banner__poster {
    padding: 12px;
  }

  .hero-banner__poster h3 {
    font-size: 15px;
  }

  .hero-banner__poster p {
    font-size: 9px;
  }

  .hero-banner__proof {
    margin-top: 20px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .hero-banner__grain,
  .hero-banner__line > span,
  .hero-banner__rot b,
  .hero-banner__lead,
  .hero-banner__cta,
  .hero-banner__proof,
  .hero-banner__col,
  .hero-banner__float,
  .hero-banner__ticker-track {
    animation: none !important;
    transition: none !important;
  }

  .hero-banner__line > span,
  .hero-banner__lead,
  .hero-banner__cta,
  .hero-banner__proof {
    transform: none;
    opacity: 1;
  }

  .hero-banner__rot b:first-child {
    opacity: 1;
    transform: none;
  }

  .hero-banner__btn-primary,
  .hero-banner__btn-ghost,
  .hero-banner__arr,
  .hero-banner__poster,
  .hero-banner__spoiler-btn {
    transition: none !important;
  }
}
</style>
