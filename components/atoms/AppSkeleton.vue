<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    variant?: 'text' | 'rect' | 'circle' | 'poster'
    width?: string
    height?: string
    radius?: string
  }>(),
  {
    variant: 'rect',
    width: undefined,
    height: undefined,
    radius: undefined,
  },
)

const inlineStyle = computed(() => {
  const style: Record<string, string> = {}
  if (props.width) style.width = props.width
  if (props.height) style.height = props.height
  if (props.radius) style.borderRadius = props.radius
  return style
})
</script>

<template>
  <span
    class="app-skeleton"
    :class="`variant-${variant}`"
    :style="inlineStyle"
    aria-hidden="true"
  />
</template>

<style scoped>
.app-skeleton {
  display: block;
  width: 100%;
  background: linear-gradient(
    90deg,
    var(--surface) 20%,
    rgba(255, 247, 237, 0.08) 50%,
    var(--surface) 80%
  );
  background-size: 200% 100%;
  animation: app-skeleton-shimmer 1.6s var(--ease-editorial) infinite;
}

.variant-text {
  height: 14px;
  border-radius: var(--radius-xs);
}

.variant-rect {
  height: 120px;
  border-radius: var(--radius-md);
}

.variant-circle {
  width: 44px;
  height: 44px;
  border-radius: var(--radius-pill);
}

.variant-poster {
  aspect-ratio: 2 / 3;
  border-radius: var(--radius-md);
}

@keyframes app-skeleton-shimmer {
  0% {
    background-position: 200% 0;
  }
  100% {
    background-position: -200% 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .app-skeleton {
    animation: none;
    background: var(--surface-raised);
  }
}
</style>
