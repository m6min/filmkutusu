<script setup lang="ts">
import { computed, onBeforeUnmount, watch } from 'vue'
import AppButton from '~/components/atoms/AppButton.vue'
import AppHeading from '~/components/atoms/AppHeading.vue'
import AppIcon from '~/components/atoms/AppIcon.vue'
import { useAuth } from '~/composables/useAuth'
import { useToast } from '~/composables/useToast'
import { useUiStore } from '~/stores/ui'

const uiStore = useUiStore()
const auth = useAuth()
const toast = useToast()
const router = useRouter()

const isOpen = computed(() => uiStore.activeModal === 'logout')

function open(): void {
  uiStore.openModal('logout')
}

function close(): void {
  if (auth.loading.value) return
  uiStore.closeModal()
}

async function confirmLogout(): Promise<void> {
  await auth.logout()
  uiStore.closeModal()
  toast.info('Oturumunuz kapatıldı.')
  void router.push('/')
}

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape' && isOpen.value) {
    close()
  }
}

watch(isOpen, (openState) => {
  if (!import.meta.client) return
  if (openState) {
    window.addEventListener('keydown', onKeydown)
  } else {
    window.removeEventListener('keydown', onKeydown)
  }
})

onBeforeUnmount(() => {
  if (import.meta.client) {
    window.removeEventListener('keydown', onKeydown)
  }
})

defineExpose({ open, close })
</script>

<template>
  <Teleport to="body">
    <Transition name="modal-fade">
      <div v-if="isOpen" class="modal-backdrop" @click.self="close">
        <div
          class="logout-dialog"
          role="dialog"
          aria-modal="true"
          aria-labelledby="logout-dialog-title"
          aria-describedby="logout-dialog-desc"
        >
        <div class="logout-dialog__header">
          <AppHeading id="logout-dialog-title" :level="2" visual-size="md">
            Çıkış yapmak istiyor musun?
          </AppHeading>
          <button
            type="button"
            class="logout-dialog__close"
            aria-label="Kapat"
            :disabled="auth.loading.value"
            @click="close"
          >
            <AppIcon name="close" :size="20" />
          </button>
        </div>

        <p id="logout-dialog-desc" class="logout-dialog__desc">
          Oturumunu kapattığında kişisel listelerin, izleme günlüğün ve yorumların güvenle saklanmaya devam eder.
        </p>

        <div class="logout-dialog__actions">
          <AppButton
            variant="secondary"
            :disabled="auth.loading.value"
            @click="close"
          >
            Vazgeç
          </AppButton>
          <AppButton
            variant="danger"
            :loading="auth.loading.value"
            @click="confirmLogout"
          >
            <AppIcon name="logout" :size="16" />
            <span>Çıkış yap</span>
          </AppButton>
        </div>
        </div>
      </div>
    </Transition>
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
  background: rgba(12, 11, 10, 0.78);
  backdrop-filter: blur(10px);
}

.logout-dialog {
  width: min(440px, 100%);
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 24px;
  border: 1px solid var(--line-subtle);
  border-radius: var(--radius-xl);
  background: var(--glass-bg-strong);
  box-shadow: var(--shadow-modal);
  color: var(--text-soft);
}

.logout-dialog__header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.logout-dialog__close {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: var(--touch-secondary);
  min-height: var(--touch-secondary);
  margin: -8px -8px 0 0;
  border-radius: var(--radius-sm);
  background: transparent;
  color: var(--muted);
  transition: background-color var(--motion-fast), color var(--motion-fast);
}

.logout-dialog__close:hover:not(:disabled) {
  background: var(--surface-raised);
  color: var(--pearl);
}

.logout-dialog__desc {
  margin: 0;
  color: var(--muted);
  font-size: 14px;
  line-height: 1.6;
}

.logout-dialog__actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 8px;
}

.modal-fade-enter-active,
.modal-fade-leave-active {
  transition: opacity var(--motion-editorial);
}

.modal-fade-enter-active .logout-dialog,
.modal-fade-leave-active .logout-dialog {
  transition: transform var(--motion-editorial), opacity var(--motion-editorial);
}

.modal-fade-enter-from,
.modal-fade-leave-to {
  opacity: 0;
}

.modal-fade-enter-from .logout-dialog,
.modal-fade-leave-to .logout-dialog {
  opacity: 0;
  transform: translateY(10px) scale(0.97);
}

@media (max-width: 480px) {
  .logout-dialog__actions {
    flex-direction: column-reverse;
  }

  .logout-dialog__actions :deep(.app-button) {
    width: 100%;
  }
}

@media (prefers-reduced-motion: reduce) {
  .logout-dialog__close,
  .modal-fade-enter-active,
  .modal-fade-leave-active,
  .modal-fade-enter-active .logout-dialog,
  .modal-fade-leave-active .logout-dialog {
    transition: none;
  }
}
</style>
