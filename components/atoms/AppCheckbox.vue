<script setup lang="ts">
withDefaults(
  defineProps<{
    modelValue?: boolean
    id?: string
    name?: string
    value?: string
    label?: string
    disabled?: boolean
    required?: boolean
    invalid?: boolean
    ariaDescribedby?: string
  }>(),
  {
    modelValue: false,
    id: undefined,
    name: undefined,
    value: undefined,
    label: undefined,
    disabled: false,
    required: false,
    invalid: false,
    ariaDescribedby: undefined,
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  change: [value: boolean]
}>()

function onChange(event: Event): void {
  const target = event.target as HTMLInputElement
  emit('update:modelValue', target.checked)
  emit('change', target.checked)
}
</script>

<template>
  <label
    :for="id"
    class="app-checkbox"
    :class="{ 'is-disabled': disabled, 'is-invalid': invalid }"
  >
    <input
      :id="id"
      :name="name"
      :value="value"
      type="checkbox"
      :checked="modelValue"
      :disabled="disabled"
      :required="required"
      :aria-invalid="invalid ? 'true' : undefined"
      :aria-describedby="ariaDescribedby"
      class="app-checkbox__input"
      @change="onChange"
    >
    <span class="app-checkbox__box" aria-hidden="true">
      <svg
        class="app-checkbox__check"
        :class="{ 'is-checked': modelValue }"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2.4"
        stroke-linecap="round"
        stroke-linejoin="round"
        focusable="false"
      >
        <path d="m5 12 4 4L19 6" />
      </svg>
    </span>
    <span v-if="$slots.default || label" class="app-checkbox__label">
      <slot>{{ label }}</slot>
    </span>
  </label>
</template>

<style scoped>
.app-checkbox {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 10px;
  min-height: var(--touch-secondary);
  color: var(--text-soft);
  font-size: 14px;
  line-height: 1.45;
  cursor: pointer;
  user-select: none;
}

.app-checkbox.is-disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.app-checkbox__input {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  padding: 0;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

.app-checkbox__box {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  flex-shrink: 0;
  border: 1.5px solid var(--line-hover);
  border-radius: var(--radius-xs);
  background: var(--surface-input);
  color: var(--on-accent);
  transition:
    background-color var(--motion-fast),
    border-color var(--motion-fast),
    box-shadow var(--motion-fast);
}

.app-checkbox__input:checked + .app-checkbox__box {
  background: var(--accent);
  border-color: var(--accent);
  box-shadow: 0 0 0 3px rgba(var(--accent-rgb), 0.18);
}

.app-checkbox.is-invalid .app-checkbox__box {
  border-color: var(--danger-border-hover);
}

.app-checkbox__input:focus-visible + .app-checkbox__box {
  outline: 2px solid var(--focus-ring);
  outline-offset: 3px;
}

.app-checkbox:hover:not(.is-disabled) .app-checkbox__box {
  border-color: var(--accent-soft);
}

.app-checkbox__check {
  width: 14px;
  height: 14px;
  opacity: 0;
  transform: scale(0.65);
  transition:
    opacity var(--motion-fast),
    transform var(--motion-editorial);
}

.app-checkbox__check.is-checked {
  opacity: 1;
  transform: scale(1);
}

.app-checkbox__label {
  color: var(--text-soft);
}

@media (prefers-reduced-motion: reduce) {
  .app-checkbox__box,
  .app-checkbox__check {
    transition: none;
  }
}
</style>
