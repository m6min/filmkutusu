<script setup lang="ts">
withDefaults(
  defineProps<{
    size?: 'sm' | 'md' | 'lg'
    label?: string
  }>(),
  {
    size: 'md',
    label: 'Yükleniyor...',
  },
)
</script>

<template>
  <span class="app-spinner" :class="`size-${size}`" role="status" :aria-label="label">
    <span class="app-spinner__ring" aria-hidden="true" />
    <span class="sr-only">{{ label }}</span>
  </span>
</template>

<style scoped>
.app-spinner {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  color: var(--accent);
}

.app-spinner__ring {
  display: block;
  border-style: solid;
  border-color: currentColor;
  border-right-color: transparent;
  border-radius: var(--radius-pill);
  animation: app-spinner-rotate 0.75s linear infinite;
}

.size-sm .app-spinner__ring {
  width: 16px;
  height: 16px;
  border-width: 2px;
}

.size-md .app-spinner__ring {
  width: 24px;
  height: 24px;
  border-width: 2.5px;
}

.size-lg .app-spinner__ring {
  width: 36px;
  height: 36px;
  border-width: 3px;
}

@keyframes app-spinner-rotate {
  to {
    transform: rotate(360deg);
  }
}

@media (prefers-reduced-motion: reduce) {
  .app-spinner__ring {
    animation: none;
    border-right-color: currentColor;
    opacity: 0.7;
  }
}
</style>
