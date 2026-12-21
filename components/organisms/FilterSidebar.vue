<script setup lang="ts">
import { computed, ref } from 'vue'
import AppButton from '~/components/atoms/AppButton.vue'
import AppHeading from '~/components/atoms/AppHeading.vue'
import AppIcon from '~/components/atoms/AppIcon.vue'
import AppSelect from '~/components/atoms/AppSelect.vue'
import FormField from '~/components/molecules/FormField.vue'
import type { CatalogFiltersMeta, FilmSortOption, SelectOption } from '~/types'

export interface FilterSidebarState {
  genre: string
  studio: string
  year: string
  sort: FilmSortOption
}

const props = withDefaults(
  defineProps<{
    modelValue: FilterSidebarState
    filtersMeta?: CatalogFiltersMeta | null
    totalResults?: number | null
  }>(),
  {
    filtersMeta: null,
    totalResults: null,
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: FilterSidebarState]
  reset: []
}>()

const mobileOpen = ref(false)

const genreOptions = computed<SelectOption[]>(() => [
  { value: '', label: 'Tüm türler' },
  ...(props.filtersMeta?.genres ?? []).map((item) => ({
    value: item.slug,
    label: `${item.name} (${item.filmCount})`,
  })),
])

const studioOptions = computed<SelectOption[]>(() => [
  { value: '', label: 'Tüm stüdyolar' },
  ...(props.filtersMeta?.studios ?? []).map((item) => ({
    value: item.slug,
    label: `${item.name} (${item.filmCount})`,
  })),
])

const yearOptions = computed<SelectOption[]>(() => [
  { value: '', label: 'Tüm yıllar' },
  ...(props.filtersMeta?.years ?? []).map((year) => ({
    value: String(year),
    label: String(year),
  })),
])

const sortOptions: SelectOption[] = [
  { value: 'popular', label: 'Popülerlik' },
  { value: 'rating_desc', label: 'En yüksek puan' },
  { value: 'year_desc', label: 'En yeni' },
  { value: 'year_asc', label: 'En eski' },
  { value: 'title_asc', label: 'Ada göre (A-Z)' },
]

const activeFilterCount = computed(() => {
  let count = 0
  if (props.modelValue.genre) count += 1
  if (props.modelValue.studio) count += 1
  if (props.modelValue.year) count += 1
  if (props.modelValue.sort !== 'popular') count += 1
  return count
})

const hasActiveFilters = computed(() => activeFilterCount.value > 0)

function updateField<K extends keyof FilterSidebarState>(key: K, value: FilterSidebarState[K]): void {
  emit('update:modelValue', {
    ...props.modelValue,
    [key]: value,
  })
}

function handleSortChange(value: string): void {
  updateField('sort', value as FilmSortOption)
}

function handleReset(): void {
  emit('reset')
  mobileOpen.value = false
}
</script>

<template>
  <aside class="filter-sidebar" aria-label="Film filtreleri">
    <div class="filter-sidebar__mobile-bar">
      <AppButton
        variant="secondary"
        block
        :aria-expanded="mobileOpen ? 'true' : 'false'"
        aria-controls="filter-sidebar-panel"
        @click="mobileOpen = !mobileOpen"
      >
        <AppIcon name="filter" :size="18" />
        <span>Filtrele ve sırala</span>
        <span v-if="activeFilterCount > 0" class="filter-sidebar__badge" aria-hidden="true">
          {{ activeFilterCount }}
        </span>
      </AppButton>
    </div>

    <div
      id="filter-sidebar-panel"
      class="filter-sidebar__panel"
      :class="{ 'is-open': mobileOpen }"
    >
      <div class="filter-sidebar__header">
        <AppHeading :level="2" visual-size="sm">Filtreler</AppHeading>
        <button
          v-if="hasActiveFilters"
          type="button"
          class="filter-sidebar__clear-link"
          @click="handleReset"
        >
          Temizle
        </button>
      </div>

      <div class="filter-sidebar__fields">
        <FormField label="Sıralama" for="filter-sort">
          <template #default="{ id }">
            <AppSelect
              :id="id"
              :model-value="modelValue.sort"
              :options="sortOptions"
              @update:model-value="handleSortChange"
            />
          </template>
        </FormField>

        <FormField label="Tür" for="filter-genre">
          <template #default="{ id }">
            <AppSelect
              :id="id"
              :model-value="modelValue.genre"
              :options="genreOptions"
              @update:model-value="updateField('genre', $event)"
            />
          </template>
        </FormField>

        <FormField label="Stüdyo" for="filter-studio">
          <template #default="{ id }">
            <AppSelect
              :id="id"
              :model-value="modelValue.studio"
              :options="studioOptions"
              @update:model-value="updateField('studio', $event)"
            />
          </template>
        </FormField>

        <FormField label="Yıl" for="filter-year">
          <template #default="{ id }">
            <AppSelect
              :id="id"
              :model-value="modelValue.year"
              :options="yearOptions"
              @update:model-value="updateField('year', $event)"
            />
          </template>
        </FormField>
      </div>

      <p v-if="totalResults !== null" class="filter-sidebar__count">
        Toplam <strong>{{ totalResults }}</strong> film listeleniyor.
      </p>

      <div class="filter-sidebar__mobile-close">
        <AppButton variant="primary" block @click="mobileOpen = false">
          Sonuçları göster
        </AppButton>
      </div>
    </div>
  </aside>
</template>

<style scoped>
.filter-sidebar {
  min-width: 0;
}

.filter-sidebar__mobile-bar {
  display: none;
}

.filter-sidebar__badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 22px;
  height: 22px;
  padding: 0 6px;
  border-radius: var(--radius-pill);
  background: var(--accent);
  color: var(--on-accent);
  font-size: 12px;
  font-weight: 700;
  line-height: 1;
  font-variant-numeric: tabular-nums;
}

.filter-sidebar__panel {
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding: 20px;
  border: 1px solid var(--line-subtle);
  border-radius: var(--radius-lg);
  background: var(--surface);
  box-shadow: var(--shadow-card);
}

@media (min-width: 901px) {
  .filter-sidebar {
    position: sticky;
    top: calc(var(--header-height) + 20px);
  }
}

.filter-sidebar__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.filter-sidebar__clear-link {
  display: inline-flex;
  align-items: center;
  min-height: var(--touch-secondary);
  padding: 6px 10px;
  border-radius: var(--radius-sm);
  background: transparent;
  color: var(--accent-soft);
  font-size: 13px;
  font-weight: 500;
}

.filter-sidebar__clear-link:hover {
  background: var(--surface-raised);
  color: var(--pearl);
}

.filter-sidebar__fields {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.filter-sidebar__count {
  margin: 0;
  padding-top: 12px;
  border-top: 1px solid var(--line);
  color: var(--muted);
  font-size: 13px;
}

.filter-sidebar__count strong {
  color: var(--pearl);
  font-weight: 600;
}

.filter-sidebar__mobile-close {
  display: none;
}

@media (max-width: 900px) {
  .filter-sidebar__mobile-bar {
    display: block;
    margin-bottom: 12px;
  }

  .filter-sidebar__panel {
    display: none;
  }

  .filter-sidebar__panel.is-open {
    display: flex;
  }

  .filter-sidebar__mobile-close {
    display: block;
  }
}
</style>
