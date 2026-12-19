<script setup lang="ts">
import { computed, onBeforeUnmount, reactive, ref, watch } from 'vue'
import AppAlert from '~/components/atoms/AppAlert.vue'
import AppButton from '~/components/atoms/AppButton.vue'
import AppCheckbox from '~/components/atoms/AppCheckbox.vue'
import AppHeading from '~/components/atoms/AppHeading.vue'
import AppIcon from '~/components/atoms/AppIcon.vue'
import AppInput from '~/components/atoms/AppInput.vue'
import AppTextarea from '~/components/atoms/AppTextarea.vue'
import FormField from '~/components/molecules/FormField.vue'
import { useListsStore } from '~/stores/lists'
import { useToast } from '~/composables/useToast'
import { useUiStore } from '~/stores/ui'
import type { FilmList } from '~/types'

const uiStore = useUiStore()
const listsStore = useListsStore()
const toast = useToast()

const isOpen = computed(() => uiStore.activeModal === 'list-editor')
const editingListId = computed(() => uiStore.modalPayload?.listId ?? null)
const editingList = computed<FilmList | null>(() => {
  if (!editingListId.value) return null
  return (
    listsStore.getListById(editingListId.value) ??
    (listsStore.activeList?.id === editingListId.value ? listsStore.activeList : null)
  )
})

const form = reactive({
  title: '',
  description: '',
  isPublic: true,
})
const localError = ref<string | null>(null)
const submitting = ref(false)

function syncForm(): void {
  localError.value = null
  if (editingList.value) {
    form.title = editingList.value.title
    form.description = editingList.value.description
    form.isPublic = editingList.value.isPublic
  } else {
    form.title = ''
    form.description = ''
    form.isPublic = true
  }
}

function close(): void {
  if (submitting.value) return
  localError.value = null
  uiStore.closeModal()
}

async function handleSubmit(): Promise<void> {
  localError.value = null
  if (!form.title.trim()) {
    localError.value = 'Liste başlığı zorunludur.'
    return
  }

  submitting.value = true
  try {
    if (editingListId.value) {
      const ok = await listsStore.updateList(editingListId.value, {
        title: form.title,
        description: form.description,
        isPublic: form.isPublic,
      })
      if (ok) {
        toast.success('Liste güncellendi.')
        uiStore.closeModal()
      } else {
        localError.value = listsStore.error || 'Liste güncellenemedi.'
      }
    } else {
      const created = await listsStore.createList({
        title: form.title,
        description: form.description,
        isPublic: form.isPublic,
      })
      if (created) {
        toast.success('Yeni listen oluşturuldu.')
        uiStore.closeModal()
      } else {
        localError.value = listsStore.error || 'Liste oluşturulamadı.'
      }
    }
  } finally {
    submitting.value = false
  }
}

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape' && isOpen.value) {
    close()
  }
}

watch(
  [isOpen, editingListId],
  ([openState]) => {
    if (!import.meta.client) return
    if (openState) {
      syncForm()
      window.addEventListener('keydown', onKeydown)
    } else {
      window.removeEventListener('keydown', onKeydown)
    }
  },
  { immediate: true },
)

onBeforeUnmount(() => {
  if (import.meta.client) {
    window.removeEventListener('keydown', onKeydown)
  }
})
</script>

<template>
  <Teleport to="body">
    <div v-if="isOpen" class="modal-backdrop" @click.self="close">
      <div
        class="list-editor-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="list-editor-title"
      >
        <div class="list-editor-modal__header">
          <AppHeading id="list-editor-title" :level="2" visual-size="md">
            {{ editingListId ? 'Listeyi düzenle' : 'Yeni liste oluştur' }}
          </AppHeading>
          <button
            type="button"
            class="list-editor-modal__close"
            aria-label="Kapat"
            :disabled="submitting"
            @click="close"
          >
            <AppIcon name="close" :size="20" />
          </button>
        </div>

        <AppAlert v-if="localError" tone="error" :message="localError" />

        <form class="list-editor-modal__form" novalidate @submit.prevent="handleSubmit">
          <FormField label="Liste başlığı" for="list-editor-name" required>
            <template #default="{ id }">
              <AppInput
                :id="id"
                v-model="form.title"
                :maxlength="80"
                placeholder="Örn: 90'lar Bilim Kurgu Seçkisi"
                :disabled="submitting"
              />
            </template>
          </FormField>

          <FormField label="Açıklama" for="list-editor-desc">
            <template #default="{ id }">
              <AppTextarea
                :id="id"
                v-model="form.description"
                :rows="3"
                :maxlength="400"
                placeholder="Bu listeyi neye göre hazırladığını kısaca yaz..."
                :disabled="submitting"
              />
            </template>
          </FormField>

          <AppCheckbox
            id="list-editor-public"
            v-model="form.isPublic"
            label="Liste herkese açık olsun"
            :disabled="submitting"
          />

          <div class="list-editor-modal__actions">
            <AppButton variant="secondary" :disabled="submitting" @click="close">
              Vazgeç
            </AppButton>
            <AppButton type="submit" variant="primary" :loading="submitting">
              {{ editingListId ? 'Değişiklikleri kaydet' : 'Listeyi oluştur' }}
            </AppButton>
          </div>
        </form>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: var(--z-modal);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  background: rgba(12, 11, 10, 0.8);
  backdrop-filter: blur(4px);
}

.list-editor-modal {
  width: min(500px, 100%);
  display: flex;
  flex-direction: column;
  gap: 18px;
  padding: 24px;
  border: 1px solid var(--line);
  border-radius: var(--radius-lg);
  background: var(--surface);
}

.list-editor-modal__header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.list-editor-modal__close {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: var(--touch-secondary);
  min-height: var(--touch-secondary);
  margin: -8px -8px 0 0;
  border-radius: var(--radius-sm);
  background: transparent;
  color: var(--muted);
}

.list-editor-modal__close:hover:not(:disabled) {
  background: var(--surface-raised);
  color: var(--pearl);
}

.list-editor-modal__form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.list-editor-modal__actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 4px;
}

@media (max-width: 480px) {
  .list-editor-modal__actions {
    flex-direction: column-reverse;
  }

  .list-editor-modal__actions :deep(.app-button) {
    width: 100%;
  }
}
</style>
