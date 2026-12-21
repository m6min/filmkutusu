<script setup lang="ts">
import AppAlert from '~/components/atoms/AppAlert.vue'
import { useUiStore } from '~/stores/ui'

const uiStore = useUiStore()
</script>

<template>
  <Teleport to="body">
    <div
      class="toast-container"
      role="region"
      aria-live="polite"
      aria-label="Bildirimler"
    >
      <TransitionGroup name="toast-item">
        <div
          v-for="toast in uiStore.toasts"
          :key="toast.id"
          class="toast-container__item"
        >
          <AppAlert
            :tone="toast.tone"
            :title="toast.title"
            :message="toast.message"
            dismissible
            @dismiss="uiStore.removeToast(toast.id)"
          />
        </div>
      </TransitionGroup>
    </div>
  </Teleport>
</template>

<style scoped>
.toast-container {
  position: fixed;
  right: 20px;
  bottom: 20px;
  z-index: var(--z-skip);
  display: flex;
  flex-direction: column;
  gap: 10px;
  width: min(380px, calc(100vw - 32px));
  pointer-events: none;
}

.toast-container__item {
  pointer-events: auto;
  border-radius: var(--radius-md);
  backdrop-filter: blur(14px);
  box-shadow: var(--shadow-float);
}

.toast-item-enter-active,
.toast-item-leave-active {
  transition: opacity var(--motion-editorial), transform var(--motion-editorial);
}

.toast-item-move {
  transition: transform var(--motion-editorial);
}

.toast-item-enter-from,
.toast-item-leave-to {
  opacity: 0;
  transform: translateY(10px);
}

@media (max-width: 600px) {
  .toast-container {
    right: 16px;
    left: 16px;
    bottom: 16px;
    width: auto;
  }
}

@media (prefers-reduced-motion: reduce) {
  .toast-item-enter-active,
  .toast-item-leave-active,
  .toast-item-move {
    transition: none;
  }
}
</style>
