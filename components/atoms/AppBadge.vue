<script setup lang="ts">
withDefaults(
  defineProps<{
    tone?: 'neutral' | 'accent' | 'priority' | 'success' | 'warning' | 'danger' | 'info'
    size?: 'sm' | 'md'
  }>(),
  {
    tone: 'neutral',
    size: 'md',
  },
)
</script>

<template>
  <span class="app-badge" :class="[`tone-${tone}`, `size-${size}`]">
    <slot />
  </span>
</template>

<style scoped>
.app-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  border: 1px solid transparent;
  border-radius: var(--radius-sm);
  font-family: var(--font-body);
  font-weight: 600;
  letter-spacing: 0.02em;
  line-height: 1.2;
  white-space: nowrap;
}

.size-sm {
  padding: 3px 8px;
  font-size: 11px;
}

.size-md {
  padding: 5px 10px;
  font-size: 12px;
}

.tone-neutral {
  background: rgba(53, 48, 43, 0.72);
  border-color: var(--line-subtle);
  color: var(--text-soft);
}

.tone-accent {
  background: rgba(var(--accent-rgb), 0.16);
  border-color: rgba(var(--accent-rgb), 0.4);
  color: var(--accent-soft);
}

.tone-priority {
  background: var(--priority);
  color: var(--pearl);
}

.tone-success {
  background: var(--success-bg);
  border-color: var(--success-border);
  color: var(--success-text);
}

.tone-warning {
  background: var(--warning-bg);
  border-color: var(--warning-border);
  color: var(--warning-text);
}

.tone-danger {
  background: var(--danger-bg);
  border-color: var(--danger-border);
  color: var(--danger-text);
}

.tone-info {
  background: var(--info-bg);
  border-color: var(--info-border);
  color: var(--info-text);
}
</style>
