<script setup lang="ts">
import { computed } from 'vue'
import AppIcon from '~/components/atoms/AppIcon.vue'
import AppRatingValue from '~/components/atoms/AppRatingValue.vue'

const props = withDefaults(
  defineProps<{
    value: number | null | undefined
    max?: number
    showValue?: boolean
    showOutOf?: boolean
    size?: 'sm' | 'md' | 'lg'
    emptyText?: string
  }>(),
  {
    max: 5,
    showValue: false,
    showOutOf: false,
    size: 'md',
    emptyText: '—',
  },
)

const iconSize = computed(() => {
  if (props.size === 'sm') return 14
  if (props.size === 'lg') return 22
  return 18
})

const clampedValue = computed(() => {
  if (typeof props.value !== 'number' || !Number.isFinite(props.value)) return 0
  return Math.max(0, Math.min(props.max, props.value))
})

const hasValue = computed(
  () => typeof props.value === 'number' && Number.isFinite(props.value) && props.value >= 0,
)

const formatter = new Intl.NumberFormat('tr-TR', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
})

const ariaLabel = computed(() => {
  if (!hasValue.value) return 'Henüz puanlanmamış'
  return `${props.max} üzerinden ${formatter.format(clampedValue.value)} yıldız`
})

const stars = computed(() => {
  return Array.from({ length: props.max }, (_, index) => {
    const rawFill = clampedValue.value - index
    const percent = Math.max(0, Math.min(1, rawFill)) * 100
    return {
      index: index + 1,
      fillPercent: `${percent}%`,
    }
  })
})
</script>

<template>
  <span class="star-rating" :class="[`size-${size}`, { 'is-empty': !hasValue }]">
    <span class="star-rating__stars" role="img" :aria-label="ariaLabel">
      <span
        v-for="star in stars"
        :key="star.index"
        class="star-rating__star"
        aria-hidden="true"
      >
        <AppIcon name="star-outline" :size="iconSize" class="star-rating__base" />
        <span class="star-rating__fill" :style="{ width: star.fillPercent }">
          <AppIcon name="star" :size="iconSize" />
        </span>
      </span>
    </span>

    <AppRatingValue
      v-if="showValue"
      :value="value"
      :max="max"
      :show-out-of="showOutOf"
      :show-star="false"
      :size="size"
      :empty-text="emptyText"
    />
  </span>
</template>

<style scoped>
.star-rating {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  vertical-align: middle;
}

.star-rating__stars {
  display: inline-flex;
  align-items: center;
  gap: 2px;
}

.star-rating__star {
  position: relative;
  display: inline-flex;
  flex-shrink: 0;
  line-height: 0;
}

.star-rating__base {
  color: var(--star-outline);
}

.star-rating__fill {
  position: absolute;
  inset: 0 auto 0 0;
  overflow: hidden;
  color: var(--rating);
  white-space: nowrap;
  filter: drop-shadow(0 0 6px rgba(255, 210, 122, 0.28));
}

.star-rating__fill :deep(.app-icon) {
  display: block;
}
</style>
