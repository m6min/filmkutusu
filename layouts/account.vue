<script setup lang="ts">
import AppIcon from '~/components/atoms/AppIcon.vue'
import ListEditorModal from '~/components/organisms/ListEditorModal.vue'
import LogoutDialog from '~/components/organisms/LogoutDialog.vue'
import SiteFooter from '~/components/organisms/SiteFooter.vue'
import SiteHeader from '~/components/organisms/SiteHeader.vue'
import ToastContainer from '~/components/organisms/ToastContainer.vue'
import WatchlistDrawer from '~/components/organisms/WatchlistDrawer.vue'
import type { IconName } from '~/types'

const accountLinks: Array<{ to: string; label: string; icon: IconName; exact?: boolean }> = [
  { to: '/hesabim', label: 'Özet', icon: 'user', exact: true },
  { to: '/hesabim/kutum', label: 'Film kutum', icon: 'bookmark' },
  { to: '/hesabim/gunluk', label: 'Günlüğüm', icon: 'calendar' },
  { to: '/hesabim/listelerim', label: 'Listelerim', icon: 'list' },
  { to: '/hesabim/yorumlarim', label: 'Yorumlarım', icon: 'edit' },
]
</script>

<template>
  <div class="layout-account">
    <a href="#main-content" class="skip-link">İçeriğe geç</a>
    <SiteHeader />

    <div class="shell layout-account__body">
      <aside class="layout-account__sidebar" aria-label="Hesap menüsü">
        <p class="layout-account__eyebrow">Hesabım</p>
        <nav class="layout-account__nav">
          <NuxtLink
            v-for="link in accountLinks"
            :key="link.to"
            :to="link.to"
            class="layout-account__link"
            :exact-active-class="link.exact ? 'is-active' : undefined"
            :active-class="!link.exact ? 'is-active' : undefined"
          >
            <AppIcon :name="link.icon" :size="18" />
            <span>{{ link.label }}</span>
          </NuxtLink>
        </nav>
      </aside>

      <main id="main-content" class="layout-account__main" tabindex="-1">
        <slot />
      </main>
    </div>

    <SiteFooter />

    <WatchlistDrawer />
    <ListEditorModal />
    <LogoutDialog />
    <ToastContainer />
  </div>
</template>

<style scoped>
.layout-account {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: var(--ink);
}

.layout-account__body {
  flex: 1 0 auto;
  display: grid;
  grid-template-columns: 240px minmax(0, 1fr);
  gap: 32px;
  padding-block: 36px 24px;
  align-items: start;
}

.layout-account__sidebar {
  position: sticky;
  top: calc(var(--header-height) + 20px);
  padding: 14px 12px 12px;
  border: 1px solid var(--line-subtle);
  border-radius: var(--radius-xl);
  background: var(--surface);
  box-shadow: var(--shadow-card);
}

.layout-account__eyebrow {
  margin: 0 0 10px;
  padding: 0 14px;
  color: var(--muted);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

.layout-account__nav {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.layout-account__link {
  position: relative;
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: var(--touch-primary);
  padding: 10px 14px;
  border: 1px solid transparent;
  border-radius: var(--radius-md);
  color: var(--text-soft);
  font-size: 14px;
  font-weight: 500;
  white-space: nowrap;
  transition: background-color var(--motion-fast), border-color var(--motion-fast), color var(--motion-fast);
}

.layout-account__link:hover {
  background: var(--surface-raised);
  color: var(--pearl);
}

.layout-account__link.is-active {
  border-color: rgba(var(--accent-rgb), 0.32);
  background: rgba(var(--accent-rgb), 0.14);
  color: var(--accent-soft);
  font-weight: 600;
}

.layout-account__link.is-active::before {
  content: '';
  position: absolute;
  left: -1px;
  top: 8px;
  bottom: 8px;
  width: 3px;
  border-radius: 0 var(--radius-xs) var(--radius-xs) 0;
  background: var(--accent);
}

.layout-account__main {
  min-width: 0;
}

@media (max-width: 900px) {
  .layout-account__body {
    grid-template-columns: 1fr;
    gap: 20px;
    padding-block: 24px;
  }

  .layout-account__sidebar {
    position: static;
    padding: 6px;
    border-radius: var(--radius-lg);
    overflow-x: auto;
    scrollbar-width: none;
    scroll-snap-type: x proximity;
    -webkit-mask-image: linear-gradient(to right, #000 0%, #000 88%, transparent 100%);
    mask-image: linear-gradient(to right, #000 0%, #000 88%, transparent 100%);
  }

  .layout-account__sidebar::-webkit-scrollbar {
    display: none;
  }

  .layout-account__eyebrow {
    display: none;
  }

  .layout-account__nav {
    flex-direction: row;
    gap: 6px;
    padding-right: 28px;
  }

  .layout-account__link {
    min-height: var(--touch-secondary);
    padding: 8px 12px;
    scroll-snap-align: start;
  }

  .layout-account__link.is-active::before {
    display: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .layout-account__link {
    transition: none;
  }
}
</style>
