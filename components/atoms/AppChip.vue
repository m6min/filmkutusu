<script setup lang="ts">
withDefaults(
  defineProps<{
    label?: string
    active?: boolean
    disabled?: boolean
    removable?: boolean
    removeLabel?: string
    type?: 'button' | 'submit'
  }>(),
  {
    label: undefined,
    active: false,
    disabled: false,
    removable: false,
    removeLabel: 'Kaldır',
    type: 'button',
  },
)

const emit = defineEmits<{
  click: [event: MouseEvent]
  remove: []
}>()
</script>

<template>
  <span
    v-if="removable"
    class="app-chip is-removable"
    :class="{ 'is-active': active, 'is-disabled': disabled }"
  >
    <span class="app-chip__text">
      <slot>{{ label }}</slot>
    </span>
    <button
      type="button"
      class="app-chip__remove"
      :disabled="disabled"
      :aria-label="label ? `${label} filtresini kaldır` : removeLabel"
      @click="emit('remove')"
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.9"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
        focusable="false"
      >
        <path d="M18 6 6 18M6 6l12 12" />
      </svg>
    </button>
  </span>

  <button
    v-else
    :type="type"
    class="app-chip is-interactive"
    :class="{ 'is-active': active }"
    :disabled="disabled"
    :aria-pressed="active ? 'true' : 'false'"
    @click="emit('click', $event)"
  >
    <slot>{{ label }}</slot>
  </button>
</template>

<style scoped>
.app-chip {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: var(--touch-secondary);
  padding: 8px 16px;
  border: 1px solid var(--line-hover);
  border-radius: var(--radius-pill);
  background: var(--surface);
  color: var(--text-soft);
  font-family: var(--font-body);
  font-size: 13px;
  font-weight: 500;
  line-height: 1.2;
  white-space: nowrap;
  transition:
    background-color var(--motion-fast),
    border-color var(--motion-fast),
    color var(--motion-fast),
    box-shadow var(--motion-fast),
    transform var(--motion-editorial);
}

.app-chip.is-active {
  background: var(--accent);
  border-color: var(--accent);
  color: var(--on-accent);
  font-weight: 600;
  box-shadow: 0 6px 18px -6px rgba(var(--accent-rgb), 0.55);
}

.app-chip.is-disabled,
.app-chip:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.app-chip.is-removable {
  padding-right: 4px;
}

.app-chip__text {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.app-chip__remove {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 34px;
  min-height: 34px;
  padding: 0;
  border: 0;
  border-radius: var(--radius-pill);
  background: transparent;
  color: inherit;
}

.app-chip__remove svg {
  width: 15px;
  height: 15px;
}

.app-chip.is-interactive:focus-visible,
.app-chip__remove:focus-visible {
  outline: 2px solid var(--focus-ring);
  outline-offset: 2px;
}

@media (hover: hover) and (pointer: fine) {
  .app-chip.is-interactive:hover:not(:disabled):not(.is-active) {
    background: var(--surface-raised);
    border-color: rgba(255, 247, 237, 0.32);
    color: var(--pearl);
    transform: translateY(-1px);
  }

  .app-chip.is-interactive.is-active:hover:not(:disabled) {
    background: var(--accent-hover);
    border-color: var(--accent-hover);
    transform: translateY(-1px);
  }

  .app-chip__remove:hover:not(:disabled) {
    background: rgba(var(--accent-rgb), 0.18);
    color: var(--pearl);
  }
}

@media (prefers-reduced-motion: reduce) {
  .app-chip {
    transition: none;
  }
}
</style>
