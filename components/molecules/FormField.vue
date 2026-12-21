<script setup lang="ts">
import { computed, useId } from 'vue'

const props = withDefaults(
  defineProps<{
    label: string
    for?: string
    id?: string
    hint?: string
    error?: string
    required?: boolean
  }>(),
  {
    for: undefined,
    id: undefined,
    hint: undefined,
    error: undefined,
    required: false,
  },
)

const generatedId = useId()
const resolvedFor = computed(() => props.for ?? props.id ?? generatedId)
const hintId = computed(() =>
  props.hint && !props.error ? `${resolvedFor.value}-hint` : undefined,
)
const errorId = computed(() => (props.error ? `${resolvedFor.value}-error` : undefined))

const describedBy = computed(() => {
  const ids: string[] = []
  if (errorId.value) ids.push(errorId.value)
  if (hintId.value) ids.push(hintId.value)
  return ids.length > 0 ? ids.join(' ') : undefined
})

const hasError = computed(() => Boolean(props.error))
</script>

<template>
  <div class="form-field" :class="{ 'has-error': hasError }">
    <div class="form-field__header">
      <label :for="resolvedFor" class="form-field__label">
        {{ label }}
        <span v-if="required" class="form-field__required" aria-hidden="true">*</span>
        <span v-if="required" class="sr-only"> (zorunlu)</span>
      </label>
    </div>

    <div class="form-field__control">
      <slot
        :id="resolvedFor"
        :hint-id="hintId"
        :error-id="errorId"
        :described-by="describedBy"
        :invalid="hasError"
      />
    </div>

    <p v-if="hint && !error" :id="hintId" class="form-field__hint">
      {{ hint }}
    </p>

    <p v-if="error" :id="errorId" class="form-field__error" role="alert">
      {{ error }}
    </p>
  </div>
</template>

<style scoped>
.form-field {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
}

.form-field__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.form-field__label {
  color: var(--text-soft);
  font-family: var(--font-body);
  font-size: 13px;
  font-weight: 500;
  line-height: 1.4;
  transition: color var(--motion-fast);
}

.form-field:focus-within .form-field__label {
  color: var(--pearl);
}

.form-field__required {
  color: var(--accent);
  margin-left: 2px;
}

.form-field__control {
  min-width: 0;
}

.form-field__hint {
  margin: 0;
  color: var(--muted);
  font-family: var(--font-body);
  font-size: 12px;
  line-height: 1.5;
}

.form-field__error {
  margin: 0;
  color: var(--danger-text);
  font-family: var(--font-body);
  font-size: 12px;
  font-weight: 500;
  line-height: 1.5;
}
</style>
