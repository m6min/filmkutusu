<script setup lang="ts">
import { computed, onBeforeUnmount, reactive, ref, watch } from 'vue'
import AppAlert from '~/components/atoms/AppAlert.vue'
import AppButton from '~/components/atoms/AppButton.vue'
import AppHeading from '~/components/atoms/AppHeading.vue'
import AppIcon from '~/components/atoms/AppIcon.vue'
import AppInput from '~/components/atoms/AppInput.vue'
import FormField from '~/components/molecules/FormField.vue'
import PasswordField from '~/components/molecules/PasswordField.vue'
import { useAuth } from '~/composables/useAuth'
import { useToast } from '~/composables/useToast'
import { useUiStore } from '~/stores/ui'

const uiStore = useUiStore()
const auth = useAuth()
const toast = useToast()

const isOpen = computed(() => uiStore.activeModal === 'login')
const reason = computed(
  () => uiStore.modalPayload?.reason || 'Bu işlemi tamamlamak için oturum açman gerekiyor.',
)

const form = reactive({
  email: '',
  password: '',
})
const localError = ref<string | null>(null)

function close(): void {
  if (auth.loading.value) return
  localError.value = null
  auth.clearError()
  uiStore.closeModal()
}

async function handleSubmit(): Promise<void> {
  localError.value = null
  if (!form.email.trim() || !form.password) {
    localError.value = 'E-posta ve şifre alanlarını doldurmalısın.'
    return
  }

  const ok = await auth.login(form.email, form.password)
  if (ok) {
    form.email = ''
    form.password = ''
    toast.success('Tekrar hoş geldin.')
    uiStore.closeModal()
  }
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
</script>

<template>
  <Teleport to="body">
    <Transition name="modal-fade">
      <div v-if="isOpen" class="modal-backdrop" @click.self="close">
        <div
          class="login-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="login-modal-title"
        >
        <div class="login-modal__header">
          <div>
            <AppHeading id="login-modal-title" :level="2" visual-size="md">
              Giriş yap
            </AppHeading>
            <p class="login-modal__reason">{{ reason }}</p>
          </div>
          <button
            type="button"
            class="login-modal__close"
            aria-label="Kapat"
            :disabled="auth.loading.value"
            @click="close"
          >
            <AppIcon name="close" :size="20" />
          </button>
        </div>

        <AppAlert
          v-if="localError || auth.error.value"
          tone="error"
          :message="localError || auth.error.value || ''"
        />

        <form class="login-modal__form" novalidate @submit.prevent="handleSubmit">
          <FormField label="E-posta" for="login-modal-email" required>
            <template #default="{ id }">
              <AppInput
                :id="id"
                v-model="form.email"
                type="email"
                autocomplete="email"
                placeholder="ornek@eposta.com"
                :disabled="auth.loading.value"
              />
            </template>
          </FormField>

          <FormField label="Şifre" for="login-modal-password" required>
            <template #default="{ id }">
              <PasswordField
                :id="id"
                v-model="form.password"
                autocomplete="current-password"
                placeholder="Şifreni gir"
                :disabled="auth.loading.value"
              />
            </template>
          </FormField>

          <AppButton
            type="submit"
            variant="primary"
            block
            :loading="auth.loading.value"
          >
            Giriş yap
          </AppButton>
        </form>

        <p class="login-modal__footer">
          Henüz hesabın yok mu?
          <NuxtLink to="/kayit" class="login-modal__link" @click="close">
            Hesap oluştur
          </NuxtLink>
        </p>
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

.login-modal {
  width: min(440px, 100%);
  display: flex;
  flex-direction: column;
  gap: 18px;
  padding: 24px;
  border: 1px solid var(--line-subtle);
  border-radius: var(--radius-xl);
  background: var(--glass-bg-strong);
  box-shadow: var(--shadow-modal);
}

.login-modal__header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.login-modal__reason {
  margin: 6px 0 0;
  color: var(--muted);
  font-size: 13px;
  line-height: 1.5;
}

.login-modal__close {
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

.login-modal__close:hover:not(:disabled) {
  background: var(--surface-raised);
  color: var(--pearl);
}

.login-modal__form {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.login-modal__footer {
  margin: 0;
  color: var(--muted);
  font-size: 13px;
  text-align: center;
}

.login-modal__link {
  color: var(--accent-soft);
  font-weight: 600;
  text-decoration: underline;
  text-underline-offset: 3px;
}

.modal-fade-enter-active,
.modal-fade-leave-active {
  transition: opacity var(--motion-editorial);
}

.modal-fade-enter-active .login-modal,
.modal-fade-leave-active .login-modal {
  transition: transform var(--motion-editorial), opacity var(--motion-editorial);
}

.modal-fade-enter-from,
.modal-fade-leave-to {
  opacity: 0;
}

.modal-fade-enter-from .login-modal,
.modal-fade-leave-to .login-modal {
  opacity: 0;
  transform: translateY(10px) scale(0.97);
}

@media (prefers-reduced-motion: reduce) {
  .login-modal__close,
  .modal-fade-enter-active,
  .modal-fade-leave-active,
  .modal-fade-enter-active .login-modal,
  .modal-fade-leave-active .login-modal {
    transition: none;
  }
}
</style>
