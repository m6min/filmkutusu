<script setup lang="ts">
withDefaults(
  defineProps<{
    label?: string
    to?: string
    active?: boolean
    variant?: 'default' | 'subtle'
  }>(),
  {
    label: undefined,
    to: undefined,
    active: false,
    variant: 'default',
  },
)
</script>

<template>
  <NuxtLink
    v-if="to"
    :to="to"
    class="app-tag is-link"
    :class="[`variant-${variant}`, { 'is-active': active }]"
  >
    <slot>{{ label }}</slot>
  </NuxtLink>

  <span
    v-else
    class="app-tag"
    :class="[`variant-${variant}`, { 'is-active': active }]"
  >
    <slot>{{ label }}</slot>
  </span>
</template>

<style scoped>
.app-tag {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 5px 12px;
  border: 1px solid var(--line-subtle);
  border-radius: var(--radius-pill);
  background: var(--surface);
  color: var(--muted);
  font-family: var(--font-body);
  font-size: 12px;
  font-weight: 500;
  line-height: 1.3;
  white-space: nowrap;
  text-decoration: none;
  transition:
    background-color var(--motion-fast),
    border-color var(--motion-fast),
    color var(--motion-fast),
    transform var(--motion-editorial);
}

.app-tag.variant-subtle {
  background: transparent;
  border-color: var(--line-subtle);
}

.app-tag.is-active {
  background: var(--accent);
  border-color: var(--accent);
  color: var(--on-accent);
  font-weight: 600;
}

.app-tag.is-link {
  min-height: var(--touch-secondary);
  padding-inline: 16px;
}

.app-tag.is-link:focus-visible {
  outline: 2px solid var(--focus-ring);
  outline-offset: 2px;
}

@media (hover: hover) and (pointer: fine) {
  .app-tag.is-link:hover:not(.is-active) {
    background: var(--surface-raised);
    border-color: var(--line-hover);
    color: var(--pearl);
    transform: translateY(-1px);
  }
}

@media (prefers-reduced-motion: reduce) {
  .app-tag {
    transition: none;
  }
}
</style>
