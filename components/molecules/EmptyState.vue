<script setup lang="ts">
import AppButton from '~/components/atoms/AppButton.vue'
import AppHeading from '~/components/atoms/AppHeading.vue'
import AppIcon from '~/components/atoms/AppIcon.vue'
import type { IconName } from '~/types'

withDefaults(
  defineProps<{
    icon?: IconName
    title: string
    description?: string
    actionLabel?: string
    actionTo?: string
  }>(),
  {
    icon: 'film',
    description: undefined,
    actionLabel: undefined,
    actionTo: undefined,
  },
)

const emit = defineEmits<{
  action: []
}>()
</script>

<template>
  <div class="empty-state">
    <div class="empty-state__icon" aria-hidden="true">
      <AppIcon :name="icon" :size="28" />
    </div>

    <AppHeading :level="3" visual-size="md" class="empty-state__title">
      {{ title }}
    </AppHeading>

    <p v-if="description" class="empty-state__description">
      {{ description }}
    </p>

    <div v-if="actionLabel || $slots.actions" class="empty-state__actions">
      <slot name="actions">
        <AppButton
          v-if="actionLabel && actionTo"
          variant="primary"
          :to="actionTo"
          @click="emit('action')"
        >
          {{ actionLabel }}
        </AppButton>
        <AppButton
          v-else-if="actionLabel"
          variant="primary"
          @click="emit('action')"
        >
          {{ actionLabel }}
        </AppButton>
      </slot>
    </div>
  </div>
</template>

<style scoped>
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 40px 24px;
  border: 1px dashed var(--line);
  border-radius: var(--radius-lg);
  background: var(--surface);
  text-align: center;
}

.empty-state__icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 56px;
  height: 56px;
  border: 1px solid var(--line);
  border-radius: var(--radius-pill);
  background: var(--surface-raised);
  color: var(--accent-soft);
}

.empty-state__description {
  max-width: 440px;
  margin: 0;
  color: var(--muted);
  font-size: 14px;
  line-height: 1.6;
}

.empty-state__actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
  margin-top: 8px;
}
</style>
