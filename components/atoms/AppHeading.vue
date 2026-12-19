<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    level?: 1 | 2 | 3 | 4 | 5 | 6
    visualSize?: 'display' | 'xl' | 'lg' | 'md' | 'sm'
    eyebrow?: string
    balance?: boolean
  }>(),
  {
    level: 2,
    visualSize: undefined,
    eyebrow: undefined,
    balance: true,
  },
)

const tag = computed(() => `h${props.level}` as const)

const resolvedSize = computed(() => {
  if (props.visualSize) return props.visualSize
  if (props.level === 1) return 'xl'
  if (props.level === 2) return 'lg'
  if (props.level === 3) return 'md'
  return 'sm'
})
</script>

<template>
  <div v-if="eyebrow" class="app-heading-group">
    <span class="app-heading-eyebrow">{{ eyebrow }}</span>
    <component
      :is="tag"
      class="app-heading"
      :class="[`size-${resolvedSize}`, { 'is-balanced': balance }]"
    >
      <slot />
    </component>
  </div>

  <component
    :is="tag"
    v-else
    class="app-heading"
    :class="[`size-${resolvedSize}`, { 'is-balanced': balance }]"
  >
    <slot />
  </component>
</template>

<style scoped>
.app-heading-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.app-heading-eyebrow {
  color: var(--accent-soft);
  font-family: var(--font-body);
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.app-heading {
  margin: 0;
  color: var(--pearl);
  font-family: var(--font-heading);
  font-weight: 600;
  line-height: 1.2;
}

.app-heading.is-balanced {
  text-wrap: balance;
}

.size-display {
  font-size: clamp(34px, 5vw, 58px);
  font-weight: 700;
  line-height: 1.08;
  letter-spacing: -0.03em;
}

.size-xl {
  font-size: clamp(28px, 3.6vw, 42px);
  font-weight: 700;
  line-height: 1.15;
  letter-spacing: -0.025em;
}

.size-lg {
  font-size: clamp(23px, 2.6vw, 32px);
  letter-spacing: -0.02em;
}

.size-md {
  font-size: clamp(18px, 1.8vw, 22px);
  letter-spacing: -0.01em;
}

.size-sm {
  font-size: 16px;
}
</style>
