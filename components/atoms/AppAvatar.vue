<script setup lang="ts">
import { computed, ref, watch } from 'vue'

interface AvatarColorPair {
  bg: string
  fg: string
}

const AVATAR_PALETTE: readonly AvatarColorPair[] = [
  { bg: '#FF7854', fg: '#1A0F0B' },
  { bg: '#BC3D3A', fg: '#FFF7ED' },
  { bg: '#FFD27A', fg: '#1A0F0B' },
  { bg: '#2B6E68', fg: '#FFF7ED' },
  { bg: '#5B4B9E', fg: '#FFF7ED' },
  { bg: '#9E5A1E', fg: '#FFF7ED' },
  { bg: '#3F6B43', fg: '#FFF7ED' },
  { bg: '#8F3F5E', fg: '#FFF7ED' },
]

const props = withDefaults(
  defineProps<{
    src?: string | null
    name: string
    color?: string | null
    size?: 'sm' | 'md' | 'lg'
    alt?: string
  }>(),
  {
    src: null,
    color: null,
    size: 'md',
    alt: undefined,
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

const initials = computed(() => {
  const parts = props.name
    .trim()
    .split(/[\s._-]+/)
    .filter(Boolean)
  if (parts.length === 0) return 'FK'
  if (parts.length === 1) return parts[0].slice(0, 2).toLocaleUpperCase('tr-TR')
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toLocaleUpperCase('tr-TR')
})

function pickContrastText(hex: string): string | null {
  const cleaned = hex.trim().replace(/^#/, '')
  if (!/^[0-9a-fA-F]{6}$/.test(cleaned)) {
    return null
  }
  const r = Number.parseInt(cleaned.slice(0, 2), 16) / 255
  const g = Number.parseInt(cleaned.slice(2, 4), 16) / 255
  const b = Number.parseInt(cleaned.slice(4, 6), 16) / 255
  const toLinear = (c: number) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
  const luminance = 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b)
  return luminance > 0.36 ? '#1A0F0B' : '#FFF7ED'
}

// SSR ve istemci ilk render tutarliligi icin isimden deterministik renk secilir.
function pickPalettePair(seed: string): AvatarColorPair {
  let hash = 0
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0
  }
  return AVATAR_PALETTE[hash % AVATAR_PALETTE.length] ?? AVATAR_PALETTE[0]!
}

const fallbackStyle = computed(() => {
  if (showImage.value) return undefined
  if (props.color) {
    const fg = pickContrastText(props.color)
    if (fg) {
      return { backgroundColor: props.color, color: fg }
    }
  }
  const pair = pickPalettePair(props.name.trim() || 'FK')
  return { backgroundColor: pair.bg, color: pair.fg }
})

function onError(): void {
  hasError.value = true
}
</script>

<template>
  <span class="app-avatar" :class="`size-${size}`" :style="fallbackStyle" :title="name">
    <img
      v-if="showImage"
      :src="src ?? undefined"
      :alt="alt ?? `${name} profil fotoğrafı`"
      class="app-avatar__img"
      loading="lazy"
      decoding="async"
      @error="onError"
    >
    <span v-else class="app-avatar__initials" aria-hidden="true">
      {{ initials }}
    </span>
    <span v-if="!showImage" class="sr-only">{{ alt ?? name }}</span>
  </span>
</template>

<style scoped>
.app-avatar {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  overflow: hidden;
  border: 1px solid rgba(255, 247, 237, 0.14);
  border-radius: var(--radius-pill);
  background: var(--surface-raised);
  color: var(--pearl);
  font-family: var(--font-heading);
  font-weight: 600;
  letter-spacing: 0.02em;
  user-select: none;
  box-shadow: 0 4px 12px -4px rgba(0, 0, 0, 0.5);
}

.size-sm {
  width: 32px;
  height: 32px;
  font-size: 11px;
}

.size-md {
  width: 44px;
  height: 44px;
  font-size: 14px;
}

.size-lg {
  width: 64px;
  height: 64px;
  font-size: 20px;
}

.app-avatar__img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.app-avatar__initials {
  line-height: 1;
}
</style>
