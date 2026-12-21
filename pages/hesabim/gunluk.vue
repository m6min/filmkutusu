<script setup lang="ts">
import { computed, ref } from 'vue'
import AppAlert from '~/components/atoms/AppAlert.vue'
import AppBadge from '~/components/atoms/AppBadge.vue'
import AppButton from '~/components/atoms/AppButton.vue'
import AppCheckbox from '~/components/atoms/AppCheckbox.vue'
import AppHeading from '~/components/atoms/AppHeading.vue'
import AppSelect from '~/components/atoms/AppSelect.vue'
import DiarySection from '~/components/organisms/DiarySection.vue'
import { useLibrary } from '~/composables/useLibrary'
import { useToast } from '~/composables/useToast'
import type { DiaryEntry, SelectOption } from '~/types'

useHead({
  title: 'Günlüğüm — filmkutusu',
})

const library = useLibrary()
const toast = useToast()

const selectedYear = ref('')
const onlyRewatch = ref(false)

const yearOptions = computed<SelectOption[]>(() => {
  const years = new Set<string>()
  for (const entry of library.diaryEntries.value) {
    const year = entry.watchedDate.slice(0, 4)
    if (/^\d{4}$/.test(year)) {
      years.add(year)
    }
  }
  const sorted = Array.from(years).sort((a, b) => b.localeCompare(a))
  return [
    { value: '', label: 'Tüm yıllar' },
    ...sorted.map((year) => ({ value: year, label: year })),
  ]
})

const filteredEntries = computed<DiaryEntry[]>(() =>
  library.diaryEntries.value.filter((entry) => {
    if (selectedYear.value && !entry.watchedDate.startsWith(selectedYear.value)) {
      return false
    }
    if (onlyRewatch.value && !entry.rewatch) {
      return false
    }
    return true
  }),
)

const hasActiveFilters = computed(() => Boolean(selectedYear.value) || onlyRewatch.value)

function resetFilters(): void {
  selectedYear.value = ''
  onlyRewatch.value = false
}

async function handleDelete(entry: DiaryEntry): Promise<void> {
  const ok = await library.deleteDiaryEntry(entry.id)
  if (ok) {
    toast.success('Günlük kaydı silindi.')
  } else {
    toast.error(library.error.value || 'Günlük kaydı silinemedi.')
  }
}
</script>

<template>
  <div class="diary-page">
    <header class="diary-page__header">
      <AppHeading :level="1" visual-size="lg">Günlüğüm</AppHeading>
      <p class="diary-page__subtitle">
        İzlediğin filmleri tarih sırasıyla takip et, yeniden izlemelerini filtrele.
      </p>
    </header>

    <AppAlert
      v-if="library.error.value"
      tone="error"
      :message="library.error.value"
    />

    <div class="diary-page__filters">
      <div class="diary-page__year">
        <AppSelect
          id="diary-year-filter"
          v-model="selectedYear"
          :options="yearOptions"
          aria-label="Yıla göre filtrele"
        />
      </div>

      <AppCheckbox
        id="diary-rewatch-filter"
        v-model="onlyRewatch"
        label="Yalnızca yeniden izlemeler"
      />

      <div class="diary-page__filters-meta">
        <AppBadge tone="neutral" size="sm">
          {{ filteredEntries.length }} kayıt
        </AppBadge>
        <AppButton
          v-if="hasActiveFilters"
          variant="ghost"
          size="compact"
          @click="resetFilters"
        >
          Sıfırla
        </AppButton>
      </div>
    </div>

    <DiarySection
      :entries="filteredEntries"
      :loading="library.loading.value"
      @delete="handleDelete"
    />
  </div>
</template>

<style scoped>
.diary-page {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.diary-page__header {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.diary-page__subtitle {
  margin: 0;
  color: var(--muted);
  font-size: 14px;
  line-height: 1.5;
}

.diary-page__filters {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 16px;
  padding: 16px;
  border: 1px solid var(--line);
  border-radius: var(--radius-lg);
  background: var(--surface);
}

.diary-page__year {
  width: min(220px, 100%);
}

.diary-page__filters-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-left: auto;
}

@media (max-width: 600px) {
  .diary-page__filters-meta {
    margin-left: 0;
    width: 100%;
    justify-content: space-between;
  }
}
</style>
