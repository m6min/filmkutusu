<script setup lang="ts">
import { computed, ref, watch } from 'vue'

const props = withDefaults(
  defineProps<{
    src?: string | null
    name: string
    size?: 'sm' | 'md' | 'lg'
    alt?: string
  }>(),
  {
    src: null,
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
  const parts = props.name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'FK'
  if (parts.length === 1) return parts[0].slice(0, 2).toLocaleUpperCase('tr-TR')
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toLocaleUpperCase('tr-TR')
})

function onError(): void {
  hasError.value = true
}
</script>

<template>
  <span class="app-avatar" :class="`size-${size}`" :title="name">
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
  border: 1px solid var(--line);
  border-radius: var(--radius-pill);
  background: var(--surface-raised);
  color: var(--pearl);
  font-family: var(--font-heading);
  font-weight: 600;
  letter-spacing: 0.02em;
  user-select: none;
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
