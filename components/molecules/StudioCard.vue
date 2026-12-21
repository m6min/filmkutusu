<script setup lang="ts">
import { computed } from 'vue'
import AppBadge from '~/components/atoms/AppBadge.vue'
import AppIcon from '~/components/atoms/AppIcon.vue'
import type { Studio } from '~/types'

const props = defineProps<{
  studio: Studio
}>()

const studioRoute = computed(() => `/studyolar/${props.studio.slug}`)
const metaLine = computed(() => {
  const parts: string[] = []
  if (props.studio.country) parts.push(props.studio.country)
  if (props.studio.foundedYear) parts.push(String(props.studio.foundedYear))
  return parts.join(' • ')
})
</script>

<template>
  <NuxtLink :to="studioRoute" class="studio-card">
    <div class="studio-card__top">
      <div class="studio-card__heading">
        <h3 class="studio-card__title">{{ studio.name }}</h3>
        <p v-if="metaLine" class="studio-card__meta">{{ metaLine }}</p>
      </div>
      <AppIcon name="arrow-up-right" :size="18" class="studio-card__arrow" />
    </div>

    <p v-if="studio.description" class="studio-card__description">
      {{ studio.description }}
    </p>

    <div class="studio-card__footer">
      <AppBadge tone="neutral" size="sm">
        {{ studio.filmCount }} film
      </AppBadge>
    </div>
  </NuxtLink>
</template>

<style scoped>
.studio-card {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 14px;
  min-height: 156px;
  padding: 20px;
  border: 1px solid var(--line-subtle);
  border-radius: var(--radius-lg);
  background: var(--surface);
  color: var(--pearl);
  text-decoration: none;
  box-shadow: var(--shadow-card);
  transition:
    transform var(--motion-editorial),
    background-color var(--motion-fast),
    border-color var(--motion-fast),
    box-shadow var(--motion-editorial);
}

.studio-card:focus-visible {
  outline: 2px solid var(--focus-ring);
  outline-offset: 3px;
}

.studio-card__top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.studio-card__heading {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.studio-card__title {
  margin: 0;
  color: var(--pearl);
  font-family: var(--font-heading);
  font-size: 19px;
  font-weight: 700;
  line-height: 1.25;
  letter-spacing: -0.015em;
}

.studio-card__meta {
  margin: 0;
  color: var(--muted);
  font-size: 12px;
  line-height: 1.4;
}

.studio-card__arrow {
  color: var(--muted);
  flex-shrink: 0;
  margin-top: 2px;
  transition: color var(--motion-fast), transform var(--motion-fast);
}

.studio-card__description {
  margin: 0;
  color: var(--text-soft);
  font-size: 13px;
  line-height: 1.55;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.studio-card__footer {
  display: flex;
  align-items: center;
  gap: 8px;
}

@media (hover: hover) and (pointer: fine) {
  .studio-card:hover {
    transform: translateY(-2px);
    background: var(--surface-raised);
    border-color: var(--line-hover);
    box-shadow: var(--shadow-float);
  }

  .studio-card:hover .studio-card__arrow {
    color: var(--accent-soft);
    transform: translate(2px, -2px);
  }
}

@media (prefers-reduced-motion: reduce) {
  .studio-card,
  .studio-card__arrow {
    transition: none;
  }

  .studio-card:hover,
  .studio-card:hover .studio-card__arrow {
    transform: none;
  }
}
</style>
