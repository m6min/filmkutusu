<script setup lang="ts">
import ListEditorModal from '~/components/organisms/ListEditorModal.vue'
import LoginModal from '~/components/organisms/LoginModal.vue'
import LogoutDialog from '~/components/organisms/LogoutDialog.vue'
import QuickViewModal from '~/components/organisms/QuickViewModal.vue'
import SiteFooter from '~/components/organisms/SiteFooter.vue'
import SiteHeader from '~/components/organisms/SiteHeader.vue'
import ToastContainer from '~/components/organisms/ToastContainer.vue'
import WatchlistDrawer from '~/components/organisms/WatchlistDrawer.vue'
</script>

<template>
  <div class="layout-default">
    <a href="#main-content" class="skip-link">İçeriğe geç</a>
    <SiteHeader />

    <main id="main-content" class="layout-default__main" tabindex="-1">
      <slot />
    </main>

    <SiteFooter />

    <WatchlistDrawer />
    <QuickViewModal />
    <LoginModal />
    <ListEditorModal />
    <LogoutDialog />
    <ToastContainer />
  </div>
</template>

<style scoped>
.layout-default {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: var(--ink);
}

.layout-default__main {
  flex: 1 0 auto;
  min-width: 0;
}
</style>
