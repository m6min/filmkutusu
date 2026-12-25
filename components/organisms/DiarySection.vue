<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import AppAlert from '~/components/atoms/AppAlert.vue'
import AppButton from '~/components/atoms/AppButton.vue'
import AppCheckbox from '~/components/atoms/AppCheckbox.vue'
import AppHeading from '~/components/atoms/AppHeading.vue'
import AppIcon from '~/components/atoms/AppIcon.vue'
import AppInput from '~/components/atoms/AppInput.vue'
import AppSkeleton from '~/components/atoms/AppSkeleton.vue'
import AppTextarea from '~/components/atoms/AppTextarea.vue'
import DiaryRow from '~/components/molecules/DiaryRow.vue'
import EmptyState from '~/components/molecules/EmptyState.vue'
import FormField from '~/components/molecules/FormField.vue'
import StarRatingInput from '~/components/molecules/StarRatingInput.vue'
import { useLibrary } from '~/composables/useLibrary'
import { useToast } from '~/composables/useToast'
import { formatDateInputValue } from '~/utils/format'
import type { DiaryEntry, FilmRatingValue, FilmSummary } from '~/types'

const props = withDefaults(
  defineProps<{
    entries?: DiaryEntry[]
    loading?: boolean
    film?: Pick<FilmSummary, 'id' | 'title' | 'year' | 'posterUrl'> | null
    showAddForm?: boolean
  }>(),
  {
    entries: undefined,
    loading: false,
    film: null,
    showAddForm: false,
  },
)

const emit = defineEmits<{
  edit: [entry: DiaryEntry]
  delete: [entry: DiaryEntry]
  saved: [entry: DiaryEntry]
  updated: [entry: DiaryEntry]
}>()

const library = useLibrary()
const toast = useToast()

const formOpen = ref(props.showAddForm)
const submitting = ref(false)
const formError = ref<string | null>(null)

const editingId = ref<string | null>(null)
const editSaving = ref(false)
const editError = ref<string | null>(null)

const editDraft = reactive<{
  watchedDate: string
  rating: FilmRatingValue | null
  liked: boolean
  rewatch: boolean
  note: string
}>({
  watchedDate: formatDateInputValue(null),
  rating: null,
  liked: false,
  rewatch: false,
  note: '',
})

const draft = reactive<{
  watchedDate: string
  rating: FilmRatingValue | null
  liked: boolean
  rewatch: boolean
  note: string
}>({
  watchedDate: formatDateInputValue(null),
  rating: null,
  liked: false,
  rewatch: false,
  note: '',
})

const resolvedEntries = computed(() => props.entries ?? library.diaryEntries.value)
const isLoading = computed(() => props.loading || library.loading.value)

function resetDraft(): void {
  draft.watchedDate = formatDateInputValue(null)
  draft.rating = null
  draft.liked = false
  draft.rewatch = false
  draft.note = ''
  formError.value = null
}

async function handleSubmit(): Promise<void> {
  if (!props.film) return
  if (!draft.watchedDate) {
    formError.value = 'İzleme tarihini seçmelisin.'
    return
  }

  submitting.value = true
  formError.value = null
  try {
    const created = await library.submitDiaryEntry(props.film, {
      filmId: props.film.id,
      watchedDate: draft.watchedDate,
      rating: draft.rating,
      liked: draft.liked,
      rewatch: draft.rewatch,
      note: draft.note,
    })
    if (created) {
      resetDraft()
      formOpen.value = false
      emit('saved', created)
    }
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Günlük kaydı eklenemedi.'
    formError.value = msg
    toast.error(msg)
  } finally {
    submitting.value = false
  }
}

function startEdit(entry: DiaryEntry): void {
  editingId.value = entry.id
  editDraft.watchedDate = entry.watchedDate
  editDraft.rating = entry.rating
  editDraft.liked = entry.liked
  editDraft.rewatch = entry.rewatch
  editDraft.note = entry.note
  editError.value = null
  emit('edit', entry)
}

function cancelEdit(): void {
  editingId.value = null
  editError.value = null
}

async function handleSaveEdit(entry: DiaryEntry): Promise<void> {
  if (!editDraft.watchedDate) {
    editError.value = 'İzleme tarihini seçmelisin.'
    return
  }

  editSaving.value = true
  editError.value = null
  try {
    const patch = {
      watchedDate: editDraft.watchedDate,
      rating: editDraft.rating,
      liked: editDraft.liked,
      rewatch: editDraft.rewatch,
      note: editDraft.note.trim(),
    }
    const ok = await library.updateDiaryEntry(entry.id, patch)
    if (ok) {
      const updatedEntry: DiaryEntry = {
        ...entry,
        ...patch,
        updatedAt: new Date().toISOString(),
      }
      toast.success('Günlük kaydı güncellendi.')
      emit('updated', updatedEntry)
      editingId.value = null
    } else {
      const msg = library.error.value || 'Günlük kaydı güncellenemedi.'
      editError.value = msg
      toast.error(msg)
    }
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Günlük kaydı güncellenemedi.'
    editError.value = msg
    toast.error(msg)
  } finally {
    editSaving.value = false
  }
}

async function handleDelete(entry: DiaryEntry): Promise<void> {
  if (editingId.value === entry.id) {
    cancelEdit()
  }
  emit('delete', entry)
  if (props.entries !== undefined) return
  const ok = await library.deleteDiaryEntry(entry.id)
  if (ok) {
    toast.success('Günlük kaydı silindi.')
  } else {
    toast.error('Günlük kaydı silinemedi.')
  }
}
</script>

<template>
  <section class="diary-section" aria-label="İzleme günlüğü">
    <div v-if="film" class="diary-section__header">
      <AppHeading :level="2" visual-size="md">İzleme günlüğü</AppHeading>
      <AppButton
        variant="secondary"
        size="compact"
        @click="formOpen = !formOpen"
      >
        <AppIcon :name="formOpen ? 'close' : 'plus'" :size="16" />
        <span>{{ formOpen ? 'Formu kapat' : 'Günlüğe ekle' }}</span>
      </AppButton>
    </div>

    <form
      v-if="film && formOpen"
      class="diary-section__form"
      novalidate
      @submit.prevent="handleSubmit"
    >
      <AppAlert v-if="formError" tone="error" :message="formError" />

      <div class="diary-section__row">
        <FormField label="İzleme tarihi" for="diary-watched-date" required>
          <template #default="{ id }">
            <AppInput
              :id="id"
              v-model="draft.watchedDate"
              type="date"
              :disabled="submitting"
            />
          </template>
        </FormField>

        <div class="diary-section__rating">
          <span class="diary-section__label">Puanın</span>
          <StarRatingInput v-model="draft.rating" :disabled="submitting" />
        </div>
      </div>

      <FormField label="Kısa not" for="diary-note">
        <template #default="{ id }">
          <AppTextarea
            :id="id"
            v-model="draft.note"
            :rows="2"
            :maxlength="300"
            placeholder="Bu izlemede sende kalan bir detay..."
            :disabled="submitting"
          />
        </template>
      </FormField>

      <div class="diary-section__checks">
        <AppCheckbox
          id="diary-liked"
          v-model="draft.liked"
          label="Bu filmi beğendim"
          :disabled="submitting"
        />
        <AppCheckbox
          id="diary-rewatch"
          v-model="draft.rewatch"
          label="Yeniden izleme"
          :disabled="submitting"
        />
      </div>

      <div class="diary-section__actions">
        <AppButton variant="ghost" :disabled="submitting" @click="formOpen = false">
          Vazgeç
        </AppButton>
        <AppButton type="submit" variant="primary" :loading="submitting">
          Günlüğe kaydet
        </AppButton>
      </div>
    </form>

    <div v-if="isLoading" class="diary-section__list" aria-busy="true" aria-label="Günlük kayıtları yükleniyor">
      <AppSkeleton v-for="n in 3" :key="n" variant="rect" height="72px" />
    </div>

    <EmptyState
      v-else-if="resolvedEntries.length === 0"
      icon="calendar"
      title="Günlük kaydı bulunamadı"
      description="İzlediğin filmleri tarih ve kısa notlarla kaydederek sinema günlüğünü oluşturabilirsin."
      action-label="Filmlere göz at"
      action-to="/filmler"
    />

    <div v-else class="diary-section__list">
      <template v-for="entry in resolvedEntries" :key="entry.id">
        <form
          v-if="editingId === entry.id"
          class="diary-section__form diary-section__form--edit"
          novalidate
          @submit.prevent="handleSaveEdit(entry)"
        >
          <AppHeading :level="3" visual-size="sm">
            {{ entry.filmTitle }} kaydını düzenle
          </AppHeading>

          <AppAlert v-if="editError" tone="error" :message="editError" />

          <div class="diary-section__row">
            <FormField label="İzleme tarihi" :for="`diary-edit-date-${entry.id}`" required>
              <template #default="{ id }">
                <AppInput
                  :id="id"
                  v-model="editDraft.watchedDate"
                  type="date"
                  :disabled="editSaving"
                />
              </template>
            </FormField>

            <div class="diary-section__rating">
              <span class="diary-section__label">Puanın</span>
              <StarRatingInput v-model="editDraft.rating" :disabled="editSaving" />
            </div>
          </div>

          <FormField label="Kısa not" :for="`diary-edit-note-${entry.id}`">
            <template #default="{ id }">
              <AppTextarea
                :id="id"
                v-model="editDraft.note"
                :rows="2"
                :maxlength="300"
                placeholder="Bu izlemede sende kalan bir detay..."
                :disabled="editSaving"
              />
            </template>
          </FormField>

          <div class="diary-section__checks">
            <AppCheckbox
              :id="`diary-edit-liked-${entry.id}`"
              v-model="editDraft.liked"
              label="Bu filmi beğendim"
              :disabled="editSaving"
            />
            <AppCheckbox
              :id="`diary-edit-rewatch-${entry.id}`"
              v-model="editDraft.rewatch"
              label="Yeniden izleme"
              :disabled="editSaving"
            />
          </div>

          <div class="diary-section__actions">
            <AppButton variant="ghost" :disabled="editSaving" @click="cancelEdit">
              Vazgeç
            </AppButton>
            <AppButton type="submit" variant="primary" :loading="editSaving">
              Kaydet
            </AppButton>
          </div>
        </form>

        <DiaryRow
          v-else
          :entry="entry"
          @edit="startEdit"
          @delete="handleDelete"
        />
      </template>
    </div>
  </section>
</template>

<style scoped>
.diary-section {
  display: flex;
  flex-direction: column;
  gap: 20px;
  min-width: 0;
}

.diary-section__header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.diary-section__form {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 22px;
  border: 1px solid var(--line-subtle);
  border-top: 2px solid color-mix(in srgb, var(--accent) 55%, var(--line-subtle));
  border-radius: var(--radius-lg);
  background: linear-gradient(180deg, var(--surface-raised) 0%, var(--surface) 100%);
  box-shadow: var(--shadow-float);
}

.diary-section__row {
  display: grid;
  grid-template-columns: minmax(0, 220px) minmax(0, 1fr);
  gap: 16px;
  align-items: end;
}

.diary-section__rating {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.diary-section__label {
  color: var(--pearl);
  font-size: 13px;
  font-weight: 500;
}

.diary-section__checks {
  display: flex;
  flex-wrap: wrap;
  gap: 16px 24px;
}

.diary-section__actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 10px;
}

.diary-section__list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

@media (max-width: 680px) {
  .diary-section__row {
    grid-template-columns: 1fr;
  }
}
</style>
