<script setup lang="ts">
import { computed, ref } from 'vue'
import AppIcon from '~/components/atoms/AppIcon.vue'
import AppInput from '~/components/atoms/AppInput.vue'

const props = withDefaults(
  defineProps<{
    modelValue?: string
    id?: string
    name?: string
    placeholder?: string
    disabled?: boolean
    readonly?: boolean
    required?: boolean
    autocomplete?: string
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
    readonly: false,
    required: false,
    autocomplete: 'current-password',
    invalid: false,
    ariaLabel: undefined,
    ariaDescribedby: undefined,
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: string]
  focus: [event: FocusEvent]
  blur: [event: FocusEvent]
  keydown: [event: KeyboardEvent]
}>()

const isVisible = ref(false)
const inputType = computed(() => (isVisible.value ? 'text' : 'password'))
const toggleLabel = computed(() => (isVisible.value ? 'Şifreyi gizle' : 'Şifreyi göster'))

function toggleVisibility(): void {
  if (props.disabled) return
  isVisible.value = !isVisible.value
}
</script>

<template>
  <div class="password-field">
    <AppInput
      :id="id"
      :name="name"
      :type="inputType"
      :model-value="modelValue"
      :placeholder="placeholder"
      :disabled="disabled"
      :readonly="readonly"
      :required="required"
      :autocomplete="autocomplete"
      :invalid="invalid"
      :aria-label="ariaLabel"
      :aria-describedby="ariaDescribedby"
      class="password-field__input"
      @update:model-value="emit('update:modelValue', $event)"
      @focus="emit('focus', $event)"
      @blur="emit('blur', $event)"
      @keydown="emit('keydown', $event)"
    />
    <button
      type="button"
      class="password-field__toggle"
      :disabled="disabled"
      :aria-label="toggleLabel"
      :aria-pressed="isVisible ? 'true' : 'false'"
      @click="toggleVisibility"
    >
      <AppIcon :name="isVisible ? 'eye-off' : 'eye'" :size="18" />
    </button>
  </div>
</template>

<style scoped>
.password-field {
  position: relative;
  display: flex;
  align-items: center;
  width: 100%;
  min-width: 0;
}

.password-field__input {
  padding-right: 54px;
}

.password-field__toggle {
  position: absolute;
  right: 2px;
  top: 50%;
  transform: translateY(-50%);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: var(--touch-secondary);
  min-height: var(--touch-secondary);
  border-radius: var(--radius-sm);
  background: transparent;
  color: var(--muted);
  transition: color var(--motion-fast), background-color var(--motion-fast);
}

.password-field__toggle:hover:not(:disabled) {
  color: var(--pearl);
  background: var(--surface-raised);
}

.password-field__toggle:focus-visible {
  outline: 2px solid var(--focus-ring);
  outline-offset: 2px;
}

.password-field__toggle:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

@media (prefers-reduced-motion: reduce) {
  .password-field__toggle {
    transition: none;
  }
}
</style>
