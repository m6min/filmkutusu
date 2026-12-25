<script setup lang="ts">
import AppIcon from '~/components/atoms/AppIcon.vue'
import type { IconName } from '~/types'

withDefaults(
  defineProps<{
    label: string
    value: string | number
    hint?: string
    icon?: IconName
  }>(),
  {
    hint: undefined,
    icon: undefined,
  },
)
</script>

<template>
  <div class="stat-card">
    <div class="stat-card__top">
      <span class="stat-card__label">{{ label }}</span>
      <span v-if="icon" class="stat-card__icon" aria-hidden="true">
        <AppIcon :name="icon" :size="18" />
      </span>
    </div>

    <span class="stat-card__value">{{ value }}</span>

    <span v-if="hint" class="stat-card__hint">{{ hint }}</span>
  </div>
</template>

<style scoped>
.stat-card {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 20px;
  border: 1px solid var(--line-subtle);
  border-radius: var(--radius-lg);
  background: var(--surface);
  box-shadow: var(--shadow-card);
  min-width: 0;
}

.stat-card__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.stat-card__label {
  color: var(--muted);
  font-family: var(--font-body);
  font-size: 13px;
  font-weight: 500;
  line-height: 1.4;
}

.stat-card__icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border: 1px solid rgba(var(--accent-rgb), 0.22);
  border-radius: var(--radius-md);
  background: rgba(var(--accent-rgb), 0.12);
  color: var(--accent-soft);
  flex-shrink: 0;
}

.stat-card__value {
  color: var(--pearl);
  font-family: var(--font-heading);
  font-size: clamp(24px, 3vw, 32px);
  font-weight: 700;
  line-height: 1.15;
  letter-spacing: -0.02em;
  font-variant-numeric: tabular-nums;
}

.stat-card__hint {
  color: var(--muted);
  font-size: 12px;
  line-height: 1.4;
}
</style>
