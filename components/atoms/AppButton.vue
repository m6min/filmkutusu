<script setup lang="ts">
import { computed } from 'vue'
import type { ButtonSize, ButtonVariant } from '~/types'

const props = withDefaults(
  defineProps<{
    variant?: ButtonVariant
    size?: ButtonSize
    type?: 'button' | 'submit' | 'reset'
    loading?: boolean
    disabled?: boolean
    to?: string
    href?: string
    external?: boolean
    block?: boolean
    ariaLabel?: string
  }>(),
  {
    variant: 'primary',
    size: 'default',
    type: 'button',
    loading: false,
    disabled: false,
    to: undefined,
    href: undefined,
    external: false,
    block: false,
    ariaLabel: undefined,
  },
)

const isInactive = computed(() => props.disabled || props.loading)

const buttonClasses = computed(() => [
  'button',
  'app-button',
  props.variant,
  {
    compact: props.size === 'compact',
    'large-button': props.size === 'large',
    'is-block': props.block,
    'is-loading': props.loading,
  },
])

function handleInactiveClick(event: MouseEvent): void {
  if (isInactive.value) {
    event.preventDefault()
    event.stopPropagation()
  }
}
</script>

<template>
  <NuxtLink
    v-if="to && !isInactive"
    :to="to"
    :class="buttonClasses"
    :aria-label="ariaLabel"
    :aria-busy="loading ? 'true' : undefined"
  >
    <span v-if="loading" class="app-button__spinner" aria-hidden="true" />
    <span class="app-button__content">
      <slot />
    </span>
  </NuxtLink>

  <a
    v-else-if="href && !isInactive"
    :href="href"
    :target="external ? '_blank' : undefined"
    :rel="external ? 'noopener noreferrer' : undefined"
    :class="buttonClasses"
    :aria-label="ariaLabel"
    :aria-busy="loading ? 'true' : undefined"
  >
    <span v-if="loading" class="app-button__spinner" aria-hidden="true" />
    <span class="app-button__content">
      <slot />
    </span>
  </a>

  <button
    v-else
    :type="to || href ? 'button' : type"
    :class="buttonClasses"
    :disabled="isInactive"
    :aria-label="ariaLabel"
    :aria-busy="loading ? 'true' : undefined"
    :aria-disabled="isInactive ? 'true' : undefined"
    @click="handleInactiveClick"
  >
    <span v-if="loading" class="app-button__spinner" aria-hidden="true" />
    <span class="app-button__content">
      <slot />
    </span>
  </button>
</template>

<style scoped>
.app-button {
  position: relative;
  text-decoration: none;
}

.app-button.is-block {
  width: 100%;
}

.app-button__content {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--touch-gap);
}

.app-button__spinner {
  width: 16px;
  height: 16px;
  border: 2px solid currentColor;
  border-right-color: transparent;
  border-radius: var(--radius-pill);
  flex-shrink: 0;
  animation: app-button-spin 0.7s linear infinite;
}

@keyframes app-button-spin {
  to {
    transform: rotate(360deg);
  }
}

@media (prefers-reduced-motion: reduce) {
  .app-button__spinner {
    animation: none;
    border-right-color: currentColor;
    opacity: 0.7;
  }
}
</style>
