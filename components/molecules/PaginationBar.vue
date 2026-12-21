<script setup lang="ts">
import { computed } from 'vue'
import AppButton from '~/components/atoms/AppButton.vue'
import AppIcon from '~/components/atoms/AppIcon.vue'

const props = withDefaults(
  defineProps<{
    page: number
    totalPages: number
    hasPrev?: boolean
    hasNext?: boolean
    disabled?: boolean
    ariaLabel?: string
  }>(),
  {
    hasPrev: undefined,
    hasNext: undefined,
    disabled: false,
    ariaLabel: 'Sayfalama',
  },
)

const emit = defineEmits<{
  change: [page: number]
}>()

const canPrev = computed(() =>
  props.hasPrev !== undefined ? props.hasPrev : props.page > 1,
)
const canNext = computed(() =>
  props.hasNext !== undefined ? props.hasNext : props.page < props.totalPages,
)

type PageItem = number | 'ellipsis-start' | 'ellipsis-end'

const pageItems = computed<PageItem[]>(() => {
  const total = Math.max(1, props.totalPages)
  const current = Math.max(1, Math.min(total, props.page))

  if (total <= 7) {
    return Array.from({ length: total }, (_, index) => index + 1)
  }

  const items: PageItem[] = [1]

  if (current > 3) {
    items.push('ellipsis-start')
  }

  const start = Math.max(2, current - 1)
  const end = Math.min(total - 1, current + 1)
  for (let i = start; i <= end; i += 1) {
    items.push(i)
  }

  if (current < total - 2) {
    items.push('ellipsis-end')
  }

  items.push(total)
  return items
})

function goTo(target: number): void {
  if (props.disabled) return
  if (target < 1 || target > props.totalPages || target === props.page) return
  emit('change', target)
}
</script>

<template>
  <nav v-if="totalPages > 1" class="pagination-bar" :aria-label="ariaLabel">
    <AppButton
      variant="secondary"
      size="compact"
      :disabled="disabled || !canPrev"
      aria-label="Önceki sayfa"
      @click="goTo(page - 1)"
    >
      <AppIcon name="chevron-left" :size="16" />
      <span>Önceki</span>
    </AppButton>

    <div class="pagination-bar__pages">
      <template v-for="item in pageItems" :key="item">
        <span
          v-if="typeof item === 'string'"
          class="pagination-bar__ellipsis"
          aria-hidden="true"
        >
          ...
        </span>
        <AppButton
          v-else
          :variant="item === page ? 'primary' : 'ghost'"
          size="compact"
          :disabled="disabled"
          :aria-label="`${item}. sayfa`"
          :aria-current="item === page ? 'page' : undefined"
          class="pagination-bar__page"
          @click="goTo(item)"
        >
          {{ item }}
        </AppButton>
      </template>
    </div>

    <AppButton
      variant="secondary"
      size="compact"
      :disabled="disabled || !canNext"
      aria-label="Sonraki sayfa"
      @click="goTo(page + 1)"
    >
      <span>Sonraki</span>
      <AppIcon name="chevron-right" :size="16" />
    </AppButton>
  </nav>
</template>

<style scoped>
.pagination-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.pagination-bar__pages {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.pagination-bar__page {
  min-width: var(--touch-secondary);
  padding-inline: 10px;
  font-variant-numeric: tabular-nums;
}

.pagination-bar__page[aria-current='page'] {
  box-shadow: var(--shadow-accent);
}

.pagination-bar__ellipsis {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 24px;
  color: var(--muted);
  font-size: 13px;
  user-select: none;
}
</style>
