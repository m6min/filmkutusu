<script setup lang="ts">
import { computed, ref } from 'vue'
import AppButton from '~/components/atoms/AppButton.vue'
import AppIcon from '~/components/atoms/AppIcon.vue'
import AppRatingValue from '~/components/atoms/AppRatingValue.vue'
import type { FilmRatingValue } from '~/types'

const props = withDefaults(
  defineProps<{
    modelValue: FilmRatingValue | null
    id?: string
    disabled?: boolean
    readonly?: boolean
    allowClear?: boolean
    label?: string
    size?: 'md' | 'lg'
  }>(),
  {
    id: undefined,
    disabled: false,
    readonly: false,
    allowClear: true,
    label: 'Puanınız',
    size: 'md',
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: FilmRatingValue | null]
}>()

const hoverValue = ref<FilmRatingValue | null>(null)
const isInteractive = computed(() => !props.disabled && !props.readonly)
const displayValue = computed(() => hoverValue.value ?? props.modelValue ?? 0)
const iconSize = computed(() => (props.size === 'lg' ? 28 : 24))

const formatter = new Intl.NumberFormat('tr-TR', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
})

const valueText = computed(() => {
  if (props.modelValue === null) return 'Puan seçilmedi'
  return `5 üzerinden ${formatter.format(props.modelValue)} yıldız`
})

function clampRating(value: number): FilmRatingValue {
  const stepped = Math.round(value * 2) / 2
  const clamped = Math.max(0.5, Math.min(5, stepped))
  return clamped as FilmRatingValue
}

function getValueFromPointer(event: MouseEvent, starIndex: number): FilmRatingValue {
  const target = event.currentTarget as HTMLElement
  const rect = target.getBoundingClientRect()
  const isLeftHalf = event.clientX - rect.left < rect.width / 2
  return clampRating(isLeftHalf ? starIndex - 0.5 : starIndex)
}

function onStarMove(event: MouseEvent, starIndex: number): void {
  if (!isInteractive.value) return
  hoverValue.value = getValueFromPointer(event, starIndex)
}

function onStarClick(event: MouseEvent, starIndex: number): void {
  if (!isInteractive.value) return
  const next = getValueFromPointer(event, starIndex)
  if (props.allowClear && next === props.modelValue) {
    emit('update:modelValue', null)
    return
  }
  emit('update:modelValue', next)
}

function onMouseLeave(): void {
  hoverValue.value = null
}

function clearRating(): void {
  if (!isInteractive.value) return
  hoverValue.value = null
  emit('update:modelValue', null)
}

function onKeydown(event: KeyboardEvent): void {
  if (!isInteractive.value) return

  const current = props.modelValue ?? 0

  if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
    event.preventDefault()
    emit('update:modelValue', clampRating(current + 0.5))
  } else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
    event.preventDefault()
    if (current <= 0.5 && props.allowClear) {
      emit('update:modelValue', null)
    } else {
      emit('update:modelValue', clampRating(current - 0.5))
    }
  } else if (event.key === 'Home') {
    event.preventDefault()
    emit('update:modelValue', 0.5)
  } else if (event.key === 'End') {
    event.preventDefault()
    emit('update:modelValue', 5)
  } else if ((event.key === 'Backspace' || event.key === 'Delete') && props.allowClear) {
    event.preventDefault()
    emit('update:modelValue', null)
  }
}

function getFillPercent(starIndex: number): string {
  const rawFill = displayValue.value - (starIndex - 1)
  const percent = Math.max(0, Math.min(1, rawFill)) * 100
  return `${percent}%`
}
</script>

<template>
  <div class="star-rating-input" :class="[`size-${size}`, { 'is-disabled': disabled }]">
    <div
      :id="id"
      class="star-rating-input__track"
      role="slider"
      :tabindex="isInteractive ? 0 : -1"
      :aria-label="label"
      aria-valuemin="0"
      aria-valuemax="5"
      :aria-valuenow="modelValue ?? 0"
      :aria-valuetext="valueText"
      :aria-disabled="disabled ? 'true' : undefined"
      :aria-readonly="readonly ? 'true' : undefined"
      @mouseleave="onMouseLeave"
      @keydown="onKeydown"
    >
      <button
        v-for="starIndex in 5"
        :key="starIndex"
        type="button"
        class="star-rating-input__star"
        tabindex="-1"
        :disabled="!isInteractive"
        :aria-label="`${starIndex} yıldız`"
        @mousemove="onStarMove($event, starIndex)"
        @click="onStarClick($event, starIndex)"
      >
        <span class="star-rating-input__glyph" aria-hidden="true">
          <AppIcon name="star-outline" :size="iconSize" class="star-rating-input__base" />
          <span class="star-rating-input__fill" :style="{ width: getFillPercent(starIndex) }">
            <AppIcon name="star" :size="iconSize" />
          </span>
        </span>
      </button>
    </div>

    <div class="star-rating-input__meta">
      <AppRatingValue
        :value="hoverValue ?? modelValue"
        :max="5"
        :show-out-of="true"
        :show-star="false"
        size="md"
        empty-text="Puan yok"
      />

      <AppButton
        v-if="allowClear && modelValue !== null && isInteractive"
        variant="ghost"
        size="compact"
        aria-label="Puanı temizle"
        @click="clearRating"
      >
        Temizle
      </AppButton>
    </div>
  </div>
</template>

<style scoped>
.star-rating-input {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
}

.star-rating-input.is-disabled {
  opacity: 0.55;
}

.star-rating-input__track {
  display: inline-flex;
  align-items: center;
  padding: 2px 4px;
  border: 1px solid var(--line-subtle);
  border-radius: var(--radius-md);
  background: var(--surface-input);
  box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.35);
  transition: border-color var(--motion-fast);
}

.star-rating-input__track:hover {
  border-color: var(--line-hover);
}

.star-rating-input__track:focus-visible {
  outline: 2px solid var(--focus-ring);
  outline-offset: 3px;
}

.star-rating-input__star {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: var(--touch-secondary);
  min-height: var(--touch-secondary);
  padding: 0;
  border-radius: var(--radius-xs);
  background: transparent;
  cursor: pointer;
  transition: transform var(--motion-fast);
}

.star-rating-input__star:hover:not(:disabled) {
  transform: scale(1.08);
}

.star-rating-input__star:disabled {
  cursor: default;
}

.star-rating-input__glyph {
  position: relative;
  display: inline-flex;
  line-height: 0;
}

.star-rating-input__base {
  color: var(--star-outline);
}

.star-rating-input__fill {
  position: absolute;
  inset: 0 auto 0 0;
  overflow: hidden;
  color: var(--rating);
  white-space: nowrap;
  filter: drop-shadow(0 0 6px rgba(255, 210, 122, 0.32));
  transition: width var(--motion-fast);
}

.star-rating-input__fill :deep(.app-icon) {
  display: block;
}

.star-rating-input__meta {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

@media (prefers-reduced-motion: reduce) {
  .star-rating-input__star {
    transition: none;
  }

  .star-rating-input__star:hover:not(:disabled) {
    transform: none;
  }
}
</style>
