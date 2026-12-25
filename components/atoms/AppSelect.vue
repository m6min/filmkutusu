<script setup lang="ts">
import type { SelectOption } from '~/types'

withDefaults(
  defineProps<{
    modelValue?: string
    options: SelectOption[]
    id?: string
    name?: string
    placeholder?: string
    disabled?: boolean
    required?: boolean
    invalid?: boolean
    ariaLabel?: string
    ariaDescribedby?: string
  }>(),
  {
    modelValue: '',
    id: undefined,
    name: undefined,
    placeholder: undefined,
    disabled: false,
    required: false,
    invalid: false,
    ariaLabel: undefined,
    ariaDescribedby: undefined,
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: string]
  change: [value: string]
  focus: [event: FocusEvent]
  blur: [event: FocusEvent]
}>()

function onChange(event: Event): void {
  const target = event.target as HTMLSelectElement
  emit('update:modelValue', target.value)
  emit('change', target.value)
}
</script>

<template>
  <div class="app-select-wrap" :class="{ 'is-disabled': disabled }">
    <select
      :id="id"
      :name="name"
      :value="modelValue"
      :disabled="disabled"
      :required="required"
      :aria-label="ariaLabel"
      :aria-describedby="ariaDescribedby"
      :aria-invalid="invalid ? 'true' : undefined"
      class="app-select"
      :class="{ 'is-invalid': invalid }"
      @change="onChange"
      @focus="emit('focus', $event)"
      @blur="emit('blur', $event)"
    >
      <option v-if="placeholder" value="" disabled>
        {{ placeholder }}
      </option>
      <option
        v-for="option in options"
        :key="option.value"
        :value="option.value"
        :disabled="option.disabled"
      >
        {{ option.label }}
      </option>
    </select>
    <svg
      class="app-select-chevron"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="1.7"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  </div>
</template>

<style scoped>
.app-select-wrap {
  position: relative;
  display: block;
  width: 100%;
}

.app-select {
  appearance: none;
  width: 100%;
  min-width: 0;
  min-height: var(--touch-primary);
  padding: 12px 42px 12px 14px;
  border: 1px solid var(--line-hover);
  border-radius: var(--radius-sm);
  background: var(--surface-input);
  color: var(--pearl);
  font-family: var(--font-body);
  font-size: 14px;
  line-height: 1.5;
  cursor: pointer;
  box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.35);
  transition:
    border-color var(--motion-fast),
    background-color var(--motion-fast),
    color var(--motion-fast),
    box-shadow var(--motion-fast);
}

.app-select:hover:not(:disabled):not(:focus) {
  border-color: rgba(255, 247, 237, 0.32);
}

.app-select:focus:not(.is-invalid) {
  border-color: var(--accent-soft);
  box-shadow:
    inset 0 1px 2px rgba(0, 0, 0, 0.35),
    0 0 0 3px rgba(var(--accent-rgb), 0.16);
}

.app-select.is-invalid {
  border-color: var(--danger-border-hover);
  background: var(--danger-bg);
}

.app-select:focus-visible {
  outline: 2px solid var(--focus-ring);
  outline-offset: 2px;
}

.app-select-chevron {
  position: absolute;
  top: 50%;
  right: 14px;
  width: 18px;
  height: 18px;
  color: var(--muted);
  transform: translateY(-50%);
  pointer-events: none;
  transition: color var(--motion-fast);
}

.app-select-wrap:not(.is-disabled):hover .app-select-chevron,
.app-select-wrap:not(.is-disabled):focus-within .app-select-chevron {
  color: var(--pearl);
}

.app-select-wrap.is-disabled .app-select-chevron {
  opacity: 0.55;
}

@media (max-width: 760px) {
  .app-select {
    font-size: 16px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .app-select {
    transition: none;
  }
}
</style>
