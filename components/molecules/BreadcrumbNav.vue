<script setup lang="ts">
import AppIcon from '~/components/atoms/AppIcon.vue'
import type { BreadcrumbItem } from '~/types'

withDefaults(
  defineProps<{
    items: BreadcrumbItem[]
    ariaLabel?: string
  }>(),
  {
    ariaLabel: 'Sayfa konumu',
  },
)
</script>

<template>
  <nav class="breadcrumb-nav" :aria-label="ariaLabel">
    <ol class="breadcrumb-nav__list">
      <li
        v-for="(item, index) in items"
        :key="`${item.label}-${index}`"
        class="breadcrumb-nav__item"
      >
        <NuxtLink
          v-if="item.to && index < items.length - 1"
          :to="item.to"
          class="breadcrumb-nav__link"
        >
          {{ item.label }}
        </NuxtLink>
        <span
          v-else
          class="breadcrumb-nav__current"
          :aria-current="index === items.length - 1 ? 'page' : undefined"
        >
          {{ item.label }}
        </span>
        <AppIcon
          v-if="index < items.length - 1"
          name="chevron-right"
          :size="14"
          class="breadcrumb-nav__separator"
        />
      </li>
    </ol>
  </nav>
</template>

<style scoped>
.breadcrumb-nav {
  width: 100%;
  min-width: 0;
}

.breadcrumb-nav__list {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.breadcrumb-nav__item {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
  font-family: var(--font-body);
  font-size: 13px;
  line-height: 1.4;
}

.breadcrumb-nav__link {
  display: inline-flex;
  align-items: center;
  min-height: var(--touch-secondary);
  padding: 0 8px;
  margin-inline: -4px;
  border-radius: var(--radius-sm);
  color: var(--muted);
  text-decoration: none;
  transition:
    color var(--motion-fast),
    background-color var(--motion-fast);
}

.breadcrumb-nav__link:hover {
  color: var(--pearl);
  background: rgba(255, 247, 237, 0.06);
}

.breadcrumb-nav__link:focus-visible {
  outline: 2px solid var(--focus-ring);
  outline-offset: 2px;
}

.breadcrumb-nav__current {
  color: var(--pearl);
  font-weight: 500;
  overflow-wrap: anywhere;
}

.breadcrumb-nav__separator {
  color: var(--control-border);
  flex-shrink: 0;
}

@media (prefers-reduced-motion: reduce) {
  .breadcrumb-nav__link {
    transition: none;
  }
}
</style>
