<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    value: number | null | undefined
    max?: number
    showOutOf?: boolean
    showStar?: boolean
    size?: 'sm' | 'md' | 'lg'
    emptyText?: string
  }>(),
  {
    max: 5,
    showOutOf: false,
    showStar: true,
    size: 'md',
    emptyText: '—',
  },
)

const formatter = new Intl.NumberFormat('tr-TR', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
})

const hasValue = computed(
  () => typeof props.value === 'number' && Number.isFinite(props.value) && props.value >= 0,
)

const formattedValue = computed(() => {
  if (!hasValue.value || props.value === null || props.value === undefined) {
    return props.emptyText
  }
  return formatter.format(props.value)
})

const ariaLabel = computed(() => {
  if (!hasValue.value) return 'Henüz puanlanmamış'
  return `${props.max} üzerinden ${formattedValue.value} puan`
})
</script>

<template>
  <span
    class="app-rating-value"
    :class="[`size-${size}`, { 'is-empty': !hasValue }]"
    :aria-label="ariaLabel"
  >
    <svg
      v-if="showStar"
      class="app-rating-value__star"
      viewBox="0 0 24 24"
      :fill="hasValue ? 'currentColor' : 'none'"
      stroke="currentColor"
      stroke-width="1.7"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="m12 3 2.8 5.7 6.3.9-4.5 4.4 1.1 6.2-5.7-3-5.7 3 1.1-6.2L3.2 9.6l6.3-.9L12 3Z" />
    </svg>
    <span class="app-rating-value__num" aria-hidden="true">{{ formattedValue }}</span>
    <span v-if="showOutOf && hasValue" class="app-rating-value__max" aria-hidden="true">
      / {{ max }}
    </span>
  </span>
</template>

<style scoped>
.app-rating-value {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  color: var(--pearl);
  font-family: var(--font-body);
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  line-height: 1.2;
}

.app-rating-value.is-empty {
  color: var(--muted);
}

.app-rating-value__star {
  color: var(--rating);
  flex-shrink: 0;
}

.app-rating-value.is-empty .app-rating-value__star {
  color: var(--star-outline);
}

.app-rating-value__max {
  color: var(--muted);
  font-weight: 400;
}

.size-sm {
  font-size: 12px;
}

.size-sm .app-rating-value__star {
  width: 14px;
  height: 14px;
}

.size-md {
  font-size: 14px;
}

.size-md .app-rating-value__star {
  width: 16px;
  height: 16px;
}

.size-lg {
  font-size: 20px;
}

.size-lg .app-rating-value__star {
  width: 22px;
  height: 22px;
}
</style>
