<script setup lang="ts">
import { computed, ref, watch } from 'vue'

const props = withDefaults(
  defineProps<{
    src?: string | null
    title: string
    year?: number | string | null
    alt?: string
    aspectRatio?: string
    loading?: 'lazy' | 'eager'
    decoding?: 'async' | 'sync' | 'auto'
    fit?: 'cover' | 'contain'
    showFallbackYear?: boolean
  }>(),
  {
    src: null,
    year: null,
    alt: undefined,
    aspectRatio: '2 / 3',
    loading: 'lazy',
    decoding: 'async',
    fit: 'cover',
    showFallbackYear: true,
  },
)

const hasError = ref(false)

watch(
  () => props.src,
  () => {
    hasError.value = false
  },
)

const showImage = computed(() => Boolean(props.src) && !hasError.value)
const computedAlt = computed(() => props.alt ?? `${props.title} afişi`)

function onError(): void {
  hasError.value = true
}
</script>

<template>
  <div class="app-poster" :style="{ aspectRatio }">
    <img
      v-if="showImage"
      :src="src ?? undefined"
      :alt="computedAlt"
      :loading="loading"
      :decoding="decoding"
      class="app-poster__img"
      :class="`fit-${fit}`"
      @error="onError"
    >
    <div v-else class="app-poster__fallback" role="img" :aria-label="computedAlt">
      <span class="app-poster__accent-line" aria-hidden="true" />
      <span class="app-poster__brand" aria-hidden="true">filmkutusu</span>
      <span class="app-poster__title" aria-hidden="true">{{ title }}</span>
      <span v-if="showFallbackYear && year" class="app-poster__year" aria-hidden="true">
        {{ year }}
      </span>
    </div>
  </div>
</template>

<style scoped>
.app-poster {
  position: relative;
  width: 100%;
  overflow: hidden;
  border-radius: var(--radius-md);
  background: var(--surface);
}

.app-poster::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
  box-shadow: inset 0 0 0 1px rgba(255, 247, 237, 0.09);
  pointer-events: none;
}

.app-poster__img {
  display: block;
  width: 100%;
  height: 100%;
}

.app-poster__img.fit-cover {
  object-fit: cover;
}

.app-poster__img.fit-contain {
  object-fit: contain;
}

.app-poster__fallback {
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  gap: 8px;
  width: 100%;
  height: 100%;
  padding: 18px 16px;
  border: 1px solid var(--line);
  border-radius: inherit;
  background:
    radial-gradient(circle at 80% 15%, rgba(var(--accent-rgb), 0.16), transparent 55%),
    linear-gradient(165deg, var(--surface-raised) 0%, var(--surface) 52%, var(--ink) 100%);
  color: var(--pearl);
}

.app-poster__accent-line {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 3px;
  background: var(--priority);
}

.app-poster__brand {
  position: absolute;
  top: 14px;
  left: 16px;
  color: var(--muted);
  font-family: var(--font-heading);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.04em;
  opacity: 0.78;
}

.app-poster__title {
  color: var(--pearl);
  font-family: var(--font-heading);
  font-size: clamp(14px, 1.5vw, 19px);
  font-weight: 700;
  line-height: 1.22;
  letter-spacing: -0.02em;
  overflow-wrap: anywhere;
  display: -webkit-box;
  -webkit-line-clamp: 4;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.app-poster__year {
  color: var(--accent-soft);
  font-family: var(--font-body);
  font-size: 12px;
  font-weight: 500;
  line-height: 1;
}
</style>
