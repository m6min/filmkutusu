<script setup lang="ts">
import { ref } from 'vue'

withDefaults(
  defineProps<{
    modelValue?: string
    id?: string
    name?: string
    placeholder?: string
    rows?: number
    disabled?: boolean
    readonly?: boolean
    required?: boolean
    invalid?: boolean
    maxlength?: number
    ariaLabel?: string
    ariaDescribedby?: string
  }>(),
  {
    modelValue: '',
    id: undefined,
    name: undefined,
    placeholder: undefined,
    rows: 4,
    disabled: false,
    readonly: false,
    required: false,
    invalid: false,
    maxlength: undefined,
    ariaLabel: undefined,
    ariaDescribedby: undefined,
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: string]
  focus: [event: FocusEvent]
  blur: [event: FocusEvent]
}>()

const textareaRef = ref<HTMLTextAreaElement | null>(null)

function onInput(event: Event): void {
  const target = event.target as HTMLTextAreaElement
  emit('update:modelValue', target.value)
}

defineExpose({
  focus: () => textareaRef.value?.focus(),
})
</script>

<template>
  <textarea
    ref="textareaRef"
    :id="id"
    :name="name"
    :value="modelValue"
    :placeholder="placeholder"
    :rows="rows"
    :disabled="disabled"
    :readonly="readonly"
    :required="required"
    :maxlength="maxlength"
    :aria-label="ariaLabel"
    :aria-describedby="ariaDescribedby"
    :aria-invalid="invalid ? 'true' : undefined"
    class="app-textarea"
    :class="{ 'is-invalid': invalid }"
    @input="onInput"
    @focus="emit('focus', $event)"
    @blur="emit('blur', $event)"
  />
</template>

<style scoped>
.app-textarea {
  width: 100%;
  min-width: 0;
  min-height: 96px;
  padding: 12px 14px;
  border: 1px solid var(--line-hover);
  border-radius: var(--radius-sm);
  background: var(--surface-input);
  color: var(--pearl);
  font-family: var(--font-body);
  font-size: 14px;
  line-height: 1.6;
  resize: vertical;
  box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.35);
  transition:
    border-color var(--motion-fast),
    background-color var(--motion-fast),
    color var(--motion-fast),
    box-shadow var(--motion-fast);
}

.app-textarea::placeholder {
  color: var(--placeholder);
}

.app-textarea:hover:not(:disabled):not(:focus) {
  border-color: rgba(255, 247, 237, 0.32);
}

.app-textarea:focus:not(.is-invalid) {
  border-color: var(--accent-soft);
  box-shadow:
    inset 0 1px 2px rgba(0, 0, 0, 0.35),
    0 0 0 3px rgba(var(--accent-rgb), 0.16);
}

.app-textarea.is-invalid {
  border-color: var(--danger-border-hover);
  background: var(--danger-bg);
}

.app-textarea:focus-visible {
  outline: 2px solid var(--focus-ring);
  outline-offset: 2px;
}

@media (max-width: 760px) {
  .app-textarea {
    font-size: 16px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .app-textarea {
    transition: none;
  }
}
</style>
