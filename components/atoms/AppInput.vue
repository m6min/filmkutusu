<script setup lang="ts">
import { ref } from 'vue'

withDefaults(
  defineProps<{
    modelValue?: string | number
    id?: string
    name?: string
    type?: 'text' | 'email' | 'password' | 'search' | 'url' | 'number' | 'tel' | 'date'
    placeholder?: string
    disabled?: boolean
    readonly?: boolean
    required?: boolean
    autocomplete?: string
    invalid?: boolean
    min?: string | number
    max?: string | number
    step?: string | number
    maxlength?: number
    ariaLabel?: string
    ariaDescribedby?: string
    inputmode?: 'text' | 'email' | 'search' | 'numeric' | 'decimal' | 'tel' | 'url' | 'none'
  }>(),
  {
    modelValue: '',
    id: undefined,
    name: undefined,
    type: 'text',
    placeholder: undefined,
    disabled: false,
    readonly: false,
    required: false,
    autocomplete: undefined,
    invalid: false,
    min: undefined,
    max: undefined,
    step: undefined,
    maxlength: undefined,
    ariaLabel: undefined,
    ariaDescribedby: undefined,
    inputmode: undefined,
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: string]
  focus: [event: FocusEvent]
  blur: [event: FocusEvent]
  keydown: [event: KeyboardEvent]
}>()

const inputRef = ref<HTMLInputElement | null>(null)

function onInput(event: Event): void {
  const target = event.target as HTMLInputElement
  emit('update:modelValue', target.value)
}

defineExpose({
  focus: () => inputRef.value?.focus(),
})
</script>

<template>
  <input
    ref="inputRef"
    :id="id"
    :name="name"
    :type="type"
    :value="modelValue"
    :placeholder="placeholder"
    :disabled="disabled"
    :readonly="readonly"
    :required="required"
    :autocomplete="autocomplete"
    :min="min"
    :max="max"
    :step="step"
    :maxlength="maxlength"
    :inputmode="inputmode"
    :aria-label="ariaLabel"
    :aria-describedby="ariaDescribedby"
    :aria-invalid="invalid ? 'true' : undefined"
    class="app-input"
    :class="{ 'is-invalid': invalid }"
    @input="onInput"
    @focus="emit('focus', $event)"
    @blur="emit('blur', $event)"
    @keydown="emit('keydown', $event)"
  >
</template>

<style scoped>
.app-input {
  width: 100%;
  min-width: 0;
  min-height: var(--touch-primary);
  padding: 12px 14px;
  border: 1px solid var(--line-hover);
  border-radius: var(--radius-sm);
  background: var(--surface-input);
  color: var(--pearl);
  font-family: var(--font-body);
  font-size: 14px;
  line-height: 1.5;
  box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.35);
  transition:
    border-color var(--motion-fast),
    background-color var(--motion-fast),
    color var(--motion-fast),
    box-shadow var(--motion-fast);
}

.app-input::placeholder {
  color: var(--placeholder);
}

.app-input:hover:not(:disabled):not(:focus) {
  border-color: rgba(255, 247, 237, 0.32);
}

.app-input:focus:not(.is-invalid) {
  border-color: var(--accent-soft);
  box-shadow:
    inset 0 1px 2px rgba(0, 0, 0, 0.35),
    0 0 0 3px rgba(var(--accent-rgb), 0.16);
}

.app-input.is-invalid {
  border-color: var(--danger-border-hover);
  background: var(--danger-bg);
}

.app-input:focus-visible {
  outline: 2px solid var(--focus-ring);
  outline-offset: 2px;
}

@media (max-width: 760px) {
  .app-input {
    font-size: 16px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .app-input {
    transition: none;
  }
}
</style>
