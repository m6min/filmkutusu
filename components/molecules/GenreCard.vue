<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import AppIcon from '~/components/atoms/AppIcon.vue'
import type { Genre } from '~/types'

const props = withDefaults(
  defineProps<{
    genre: Genre
    size?: 'default' | 'wide'
  }>(),
  {
    size: 'default',
  },
)

const hasImageError = ref(false)

watch(
  () => props.genre.imageUrl,
  () => {
    hasImageError.value = false
  },
)

const showImage = computed(() => Boolean(props.genre.imageUrl) && !hasImageError.value)
const genreRoute = computed(() => `/turler/${props.genre.slug}`)

function onImageError(): void {
  hasImageError.value = true
}
</script>

<template>
  <NuxtLink
    :to="genreRoute"
    class="genre-card"
    :class="`size-${size}`"
    :style="{ '--genre-accent': genre.accentColor || 'var(--accent)' }"
  >
    <img
      v-if="showImage"
      :src="genre.imageUrl ?? undefined"
      :alt="`${genre.name} türü görseli`"
      class="genre-card__image"
      :style="{ objectPosition: genre.imagePosition || 'center' }"
      loading="lazy"
      decoding="async"
      @error="onImageError"
    >
    <span class="genre-card__overlay" aria-hidden="true" />

    <div class="genre-card__content">
      <div class="genre-card__top">
        <span class="genre-card__count">{{ genre.filmCount }} film</span>
        <span class="genre-card__arrow" aria-hidden="true">
          <AppIcon name="arrow-up-right" :size="18" />
        </span>
      </div>

      <div class="genre-card__bottom">
        <h3 class="genre-card__title">{{ genre.name }}</h3>
        <p v-if="genre.description && size === 'wide'" class="genre-card__description">
          {{ genre.description }}
        </p>
      </div>
    </div>
  </NuxtLink>
</template>

<style scoped>
.genre-card {
  position: relative;
  display: flex;
  min-height: 150px;
  padding: 20px;
  border: 1px solid var(--line-subtle);
  border-radius: var(--radius-lg);
  overflow: hidden;
  background:
    radial-gradient(circle at 85% 20%, color-mix(in srgb, var(--genre-accent) 26%, transparent), transparent 60%),
    linear-gradient(155deg, var(--surface-raised) 0%, var(--surface) 58%, var(--ink) 100%);
  color: var(--pearl);
  text-decoration: none;
  box-shadow:
    inset 0 0 0 1px rgba(255, 247, 237, 0.05),
    var(--shadow-card);
  transition:
    transform var(--motion-editorial),
    border-color var(--motion-fast),
    box-shadow var(--motion-editorial);
}

.genre-card.size-wide {
  min-height: 180px;
}

.genre-card:focus-visible {
  outline: 2px solid var(--focus-ring);
  outline-offset: 3px;
}

.genre-card__image {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 280ms ease;
}

.genre-card__overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    180deg,
    rgba(18, 17, 16, 0.35) 0%,
    rgba(18, 17, 16, 0.72) 55%,
    rgba(18, 17, 16, 0.92) 100%
  );
  pointer-events: none;
}

.genre-card__content {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 16px;
  width: 100%;
}

.genre-card__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.genre-card__count {
  display: inline-flex;
  align-items: center;
  padding: 4px 10px;
  border: 1px solid rgba(255, 247, 237, 0.14);
  border-radius: var(--radius-pill);
  background: var(--glass-dark);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  color: var(--text-soft);
  font-family: var(--font-body);
  font-size: 12px;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
}

.genre-card__arrow {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: var(--radius-pill);
  border: 1px solid rgba(255, 247, 237, 0.22);
  background: var(--glass-dark);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  color: var(--pearl);
  transition:
    transform var(--motion-fast),
    background-color var(--motion-fast),
    border-color var(--motion-fast),
    color var(--motion-fast);
}

.genre-card__bottom {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.genre-card__title {
  margin: 0;
  color: var(--pearl);
  font-family: var(--font-heading);
  font-size: clamp(20px, 2vw, 24px);
  font-weight: 700;
  line-height: 1.2;
  letter-spacing: -0.02em;
}

.genre-card__description {
  margin: 0;
  color: var(--text-soft);
  font-size: 13px;
  line-height: 1.5;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

@media (hover: hover) and (pointer: fine) {
  .genre-card:hover {
    transform: translateY(-2px);
    border-color: var(--line-hover);
    box-shadow:
      inset 0 0 0 1px rgba(255, 247, 237, 0.08),
      var(--shadow-float);
  }

  .genre-card:hover .genre-card__image {
    transform: scale(1.04);
  }

  .genre-card:hover .genre-card__arrow {
    background: var(--accent);
    border-color: var(--accent);
    color: var(--on-accent);
    transform: translate(2px, -2px);
  }
}

@media (prefers-reduced-motion: reduce) {
  .genre-card,
  .genre-card__image,
  .genre-card__arrow {
    transition: none;
  }

  .genre-card:hover,
  .genre-card:hover .genre-card__image,
  .genre-card:hover .genre-card__arrow {
    transform: none;
  }
}
</style>
