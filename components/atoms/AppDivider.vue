<script setup lang="ts">
withDefaults(
  defineProps<{
    orientation?: 'horizontal' | 'vertical'
    spacing?: 'none' | 'sm' | 'md' | 'lg'
    label?: string
  }>(),
  {
    orientation: 'horizontal',
    spacing: 'md',
    label: undefined,
  },
)
</script>

<template>
  <div
    v-if="orientation === 'vertical'"
    class="app-divider is-vertical"
    :class="`space-${spacing}`"
    role="separator"
    aria-orientation="vertical"
  />

  <div
    v-else-if="label"
    class="app-divider is-labeled"
    :class="`space-${spacing}`"
    role="separator"
    :aria-label="label"
  >
    <span class="app-divider__line" aria-hidden="true" />
    <span class="app-divider__label">{{ label }}</span>
    <span class="app-divider__line" aria-hidden="true" />
  </div>

  <hr
    v-else
    class="app-divider is-horizontal"
    :class="`space-${spacing}`"
  >
</template>

<style scoped>
.app-divider.is-horizontal {
  width: 100%;
  height: 1px;
  border: 0;
  background: linear-gradient(
    90deg,
    transparent 0%,
    var(--line-hover) 15%,
    var(--line-hover) 85%,
    transparent 100%
  );
}

.app-divider.is-vertical {
  width: 1px;
  align-self: stretch;
  min-height: 20px;
  background: var(--line-subtle);
}

.app-divider.is-labeled {
  display: flex;
  align-items: center;
  gap: 14px;
  width: 100%;
}

.app-divider__line {
  flex: 1;
  height: 1px;
  background: var(--line-subtle);
}

.app-divider__label {
  color: var(--muted);
  font-family: var(--font-body);
  font-size: 12px;
  font-weight: 500;
  white-space: nowrap;
}

.space-none {
  margin: 0;
}

.is-horizontal.space-sm,
.is-labeled.space-sm {
  margin: var(--space-3) 0;
}

.is-horizontal.space-md,
.is-labeled.space-md {
  margin: var(--space-6) 0;
}

.is-horizontal.space-lg,
.is-labeled.space-lg {
  margin: var(--space-10) 0;
}

.is-vertical.space-sm {
  margin: 0 var(--space-2);
}

.is-vertical.space-md {
  margin: 0 var(--space-4);
}

.is-vertical.space-lg {
  margin: 0 var(--space-6);
}
</style>
