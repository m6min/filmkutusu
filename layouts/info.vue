<script setup lang="ts">
import LogoutDialog from '~/components/organisms/LogoutDialog.vue'
import SiteFooter from '~/components/organisms/SiteFooter.vue'
import SiteHeader from '~/components/organisms/SiteHeader.vue'
import ToastContainer from '~/components/organisms/ToastContainer.vue'
import WatchlistDrawer from '~/components/organisms/WatchlistDrawer.vue'
</script>

<template>
  <div class="layout-info">
    <a href="#main-content" class="skip-link">İçeriğe geç</a>
    <SiteHeader />

    <main id="main-content" class="layout-info__main" tabindex="-1">
      <div class="layout-info__container">
        <slot />
      </div>
    </main>

    <SiteFooter />

    <WatchlistDrawer />
    <LogoutDialog />
    <ToastContainer />
  </div>
</template>

<style scoped>
.layout-info {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: var(--ink);
}

.layout-info__main {
  flex: 1 0 auto;
  padding: 48px 18px 56px;
}

.layout-info__container {
  width: min(840px, 100%);
  margin-inline: auto;
}

@media (max-width: 600px) {
  .layout-info__main {
    padding: 32px 18px 36px;
  }
}
</style>
