<script setup lang="ts">
import { computed } from 'vue'
import type { AlertTone } from '~/types'

const props = withDefaults(
  defineProps<{
    tone?: AlertTone
    title?: string
    message?: string
    dismissible?: boolean
    live?: 'polite' | 'assertive'
  }>(),
  {
    tone: 'info',
    title: undefined,
    message: undefined,
    dismissible: false,
    live: undefined,
  },
)

const emit = defineEmits<{
  dismiss: []
}>()

const role = computed(() => (props.tone === 'error' ? 'alert' : 'status'))
const ariaLive = computed(() => props.live ?? (props.tone === 'error' ? 'assertive' : 'polite'))

const iconPath = computed(() => {
  switch (props.tone) {
    case 'success':
      return 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-12 0 2 2 4-4'
    case 'warning':
      return 'M12 9v4M12 17h.01M10.3 3.9 2.4 18a2 2 0 0 0 1.7 3h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z'
    case 'error':
      return 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm-3-6 6-6m0 6-6-6'
    default:
      return 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 8h.01M11 12h1v4h1'
  }
})
</script>

<template>
  <div
    class="app-alert"
    :class="`tone-${tone}`"
    :role="role"
    :aria-live="ariaLive"
  >
    <svg
      class="app-alert__icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="1.7"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path :d="iconPath" />
    </svg>

    <div class="app-alert__body">
      <p v-if="title" class="app-alert__title">{{ title }}</p>
      <div class="app-alert__message">
        <slot>{{ message }}</slot>
      </div>
    </div>

    <button
      v-if="dismissible"
      type="button"
      class="app-alert__dismiss"
      aria-label="Bildirimi kapat"
      @click="emit('dismiss')"
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.7"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
        focusable="false"
      >
        <path d="M18 6 6 18M6 6l12 12" />
      </svg>
    </button>
  </div>
</template>

<style scoped>
.app-alert {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 14px 16px;
  border: 1px solid var(--info-border);
  border-left-width: 3px;
  border-radius: var(--radius-md);
  background: var(--info-bg);
  color: var(--info-text);
  font-family: var(--font-body);
  font-size: 14px;
  line-height: 1.55;
  box-shadow: var(--shadow-card);
}

.tone-info {
  background: var(--info-bg);
  border-color: var(--info-border);
  color: var(--info-text);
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

.tone-error {
  background: var(--danger-bg);
  border-color: var(--danger-border);
  color: var(--danger-text);
}

.app-alert__icon {
  width: 20px;
  height: 20px;
  margin-top: 2px;
  flex-shrink: 0;
}

.app-alert__body {
  flex: 1;
  min-width: 0;
}

.app-alert__title {
  margin: 0 0 4px;
  font-weight: 600;
  color: inherit;
}

.app-alert__message {
  color: inherit;
}

.app-alert__dismiss {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: var(--touch-secondary);
  min-height: var(--touch-secondary);
  margin: -10px -10px -10px 0;
  padding: 0;
  border: 1px solid transparent;
  border-radius: var(--radius-sm);
  background: transparent;
  color: inherit;
  flex-shrink: 0;
}

.app-alert__dismiss svg {
  width: 18px;
  height: 18px;
}

.app-alert__dismiss:focus-visible {
  outline: 2px solid var(--focus-ring);
  outline-offset: 2px;
}

@media (hover: hover) and (pointer: fine) {
  .app-alert__dismiss:hover {
    background: rgba(255, 255, 255, 0.08);
  }
}
</style>
