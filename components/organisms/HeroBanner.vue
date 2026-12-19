<script setup lang="ts">
import { computed } from 'vue'
import AppButton from '~/components/atoms/AppButton.vue'
import AppIcon from '~/components/atoms/AppIcon.vue'
import { useAuthStore } from '~/stores/auth'
import type { Banner } from '~/types'

const props = withDefaults(
  defineProps<{
    banner?: Banner | null
  }>(),
  {
    banner: null,
  },
)

const authStore = useAuthStore()

const primaryTo = computed(() => {
  if (authStore.isAuthenticated) return '/hesabim'
  return props.banner?.ctaTo || '/kayit'
})

const primaryLabel = computed(() => {
  if (authStore.isAuthenticated) return 'Film kutuma git'
  return props.banner?.ctaLabel || 'Kendi filmkutunu oluştur'
})

const secondaryTo = computed(() => props.banner?.secondaryTo || '/filmler')
const secondaryLabel = computed(() => props.banner?.secondaryLabel || 'Önce filmlere göz at')

const backgroundStyle = computed(() => {
  if (props.banner?.imageUrl) {
    return { backgroundImage: `url('${props.banner.imageUrl}')` }
  }
  return undefined
})

const photoCredit = computed(() => props.banner?.photoCredit || 'Sunil Prajapati / Unsplash')
const photoSourceUrl = computed(
  () =>
    props.banner?.photoSourceUrl ||
    'https://unsplash.com/photos/a-theater-with-red-chairs-and-a-projector-screen-x98hoavNuj4',
)
</script>

<template>
  <section class="hero-banner" aria-labelledby="hero-heading">
    <div class="hero-banner__photo" :style="backgroundStyle" aria-hidden="true" />
    <div class="hero-banner__vignette" aria-hidden="true" />

    <div class="shell hero-banner__content">
      <div class="hero-banner__copy">
        <h1 id="hero-heading" class="hero-banner__title">
          İzlediğin filmleri biriktir,<br>
          izleyeceklerine yer aç,<br>
          <em>hikâyeni paylaş.</em>
        </h1>

        <div class="hero-banner__actions">
          <AppButton :to="primaryTo" variant="primary" size="large">
            {{ primaryLabel }}
          </AppButton>

          <NuxtLink :to="secondaryTo" class="hero-banner__explore">
            <span>{{ secondaryLabel }}</span>
            <AppIcon name="arrow-right" :size="18" />
          </NuxtLink>
        </div>
      </div>

      <div class="hero-banner__bottom">
        <a
          class="hero-banner__credit"
          :href="photoSourceUrl"
          target="_blank"
          rel="noopener noreferrer"
        >
          <span>Fotoğraf: {{ photoCredit }}</span>
          <AppIcon name="arrow-up-right" :size="14" />
        </a>
      </div>
    </div>
  </section>
</template>

<style scoped>
.hero-banner {
  position: relative;
  display: flex;
  align-items: flex-end;
  min-height: clamp(540px, 82vh, 760px);
  overflow: hidden;
  background: var(--ink);
  isolation: isolate;
}

.hero-banner__photo {
  position: absolute;
  inset: 0;
  background-image: var(--cinema-image);
  background-position: center;
  background-size: cover;
  background-repeat: no-repeat;
  transform: scale(1.01);
  z-index: -2;
}

.hero-banner__vignette {
  position: absolute;
  inset: 0;
  background:
    linear-gradient(90deg, rgba(18, 17, 16, 0.92) 0%, rgba(18, 17, 16, 0.62) 48%, rgba(18, 17, 16, 0.25) 100%),
    linear-gradient(180deg, rgba(18, 17, 16, 0.45) 0%, transparent 32%, rgba(18, 17, 16, 0.96) 100%);
  z-index: -1;
}

.hero-banner__content {
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  gap: 36px;
  min-height: inherit;
  padding-top: calc(var(--header-height) + 40px);
  padding-bottom: 36px;
}

.hero-banner__copy {
  display: flex;
  flex-direction: column;
  gap: 28px;
  max-width: 720px;
}

.hero-banner__title {
  margin: 0;
  color: var(--pearl);
  font-family: var(--font-heading);
  font-size: clamp(32px, 5vw, 58px);
  font-weight: 700;
  line-height: 1.09;
  letter-spacing: -0.03em;
}

.hero-banner__title em {
  color: var(--accent);
  font-style: normal;
}

.hero-banner__actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 16px 24px;
}

.hero-banner__explore {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: var(--touch-primary);
  padding: 8px 12px;
  border-radius: var(--radius-md);
  color: var(--pearl);
  font-size: 14px;
  font-weight: 500;
  transition: color var(--motion-fast), background-color var(--motion-fast);
}

.hero-banner__bottom {
  display: flex;
  justify-content: flex-end;
}

.hero-banner__credit {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: var(--touch-secondary);
  padding: 6px 10px;
  border-radius: var(--radius-sm);
  color: var(--muted);
  font-size: 12px;
  transition: color var(--motion-fast), background-color var(--motion-fast);
}

@media (hover: hover) and (pointer: fine) {
  .hero-banner__explore:hover {
    color: var(--accent-soft);
    background: rgba(255, 247, 237, 0.08);
  }

  .hero-banner__credit:hover {
    color: var(--pearl);
    background: rgba(18, 17, 16, 0.65);
  }
}

@media (max-width: 760px) {
  .hero-banner {
    min-height: 520px;
  }

  .hero-banner__content {
    gap: 24px;
    padding-top: calc(var(--header-height-mobile) + 36px);
    padding-bottom: 24px;
  }

  .hero-banner__copy {
    gap: 20px;
  }

  .hero-banner__actions {
    flex-direction: column;
    align-items: stretch;
    gap: 12px;
  }

  .hero-banner__explore {
    justify-content: center;
  }

  .hero-banner__bottom {
    justify-content: flex-start;
  }
}

@media (prefers-reduced-motion: reduce) {
  .hero-banner__explore,
  .hero-banner__credit {
    transition: none;
  }
}
</style>
