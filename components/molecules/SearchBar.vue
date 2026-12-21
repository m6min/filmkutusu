<script setup lang="ts">
import { computed } from 'vue'
import AppButton from '~/components/atoms/AppButton.vue'
import AppIcon from '~/components/atoms/AppIcon.vue'
import AppInput from '~/components/atoms/AppInput.vue'

const props = withDefaults(
  defineProps<{
    modelValue?: string
    variant?: 'compact' | 'hero' | 'default'
    placeholder?: string
    buttonLabel?: string
    ariaLabel?: string
    disabled?: boolean
    loading?: boolean
    id?: string
    name?: string
  }>(),
  {
    modelValue: '',
    variant: 'default',
    placeholder: 'Film, yönetmen veya tür ara...',
    buttonLabel: 'Ara',
    ariaLabel: 'Film kataloğunda ara',
    disabled: false,
    loading: false,
    id: undefined,
    name: 'q',
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: string]
  submit: [query: string]
  clear: []
}>()

const hasValue = computed(() => props.modelValue.trim().length > 0)

function onSubmit(): void {
  emit('submit', props.modelValue.trim())
}

function onClear(): void {
  emit('update:modelValue', '')
  emit('clear')
}
</script>

<template>
  <form
    class="search-bar"
    :class="`variant-${variant}`"
    role="search"
    :aria-label="ariaLabel"
    @submit.prevent="onSubmit"
  >
    <div class="search-bar__field">
      <AppIcon name="search" :size="variant === 'compact' ? 16 : 18" class="search-bar__icon" />
      <AppInput
        :id="id"
        :name="name"
        type="search"
        :model-value="modelValue"
        :placeholder="placeholder"
        :disabled="disabled"
        :aria-label="ariaLabel"
        inputmode="search"
        autocomplete="off"
        class="search-bar__input"
        @update:model-value="emit('update:modelValue', $event)"
      />
      <button
        v-if="hasValue && !disabled"
        type="button"
        class="search-bar__clear"
        :disabled="disabled"
        aria-label="Aramayı temizle"
        @click="onClear"
      >
        <AppIcon name="close" :size="16" />
      </button>
    </div>

    <AppButton
      v-if="variant !== 'compact'"
      type="submit"
      :variant="variant === 'hero' ? 'primary' : 'secondary'"
      :size="variant === 'hero' ? 'large' : 'default'"
      :loading="loading"
      :disabled="disabled"
      class="search-bar__submit"
    >
      {{ buttonLabel }}
    </AppButton>
  </form>
</template>

<style scoped>
.search-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  min-width: 0;
}

.search-bar__field {
  position: relative;
  display: flex;
  align-items: center;
  flex: 1 1 auto;
  min-width: 0;
}

.search-bar__icon {
  position: absolute;
  left: 14px;
  color: var(--muted);
  pointer-events: none;
  z-index: 1;
  transition: color var(--motion-fast);
}

.search-bar__field:focus-within .search-bar__icon {
  color: var(--accent-soft);
}

.search-bar__input {
  padding-left: 42px;
  padding-right: 44px;
}

.search-bar__clear {
  position: absolute;
  right: 2px;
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

.search-bar__clear:hover {
  color: var(--pearl);
  background: var(--surface-raised);
}

.search-bar__clear:focus-visible {
  outline: 2px solid var(--focus-ring);
  outline-offset: 2px;
}

.search-bar__submit {
  flex-shrink: 0;
}

.variant-compact .search-bar__input {
  min-height: var(--touch-secondary);
  padding-left: 38px;
  padding-right: 44px;
  font-size: 13px;
  background: var(--glass-dark);
  border-color: var(--line-subtle);
  backdrop-filter: blur(10px);
}

.variant-compact .search-bar__icon {
  left: 12px;
}

.variant-hero .search-bar__input {
  min-height: 52px;
  font-size: 15px;
  background: var(--glass-dark);
  border-color: var(--line-hover);
  backdrop-filter: blur(12px);
  box-shadow: var(--shadow-card);
}

@media (max-width: 600px) {
  .variant-hero {
    flex-direction: column;
    align-items: stretch;
  }

  .variant-hero .search-bar__submit {
    width: 100%;
  }
}

@media (prefers-reduced-motion: reduce) {
  .search-bar__clear {
    transition: none;
  }
}
</style>
