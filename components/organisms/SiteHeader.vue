<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import AppButton from '~/components/atoms/AppButton.vue'
import AppIcon from '~/components/atoms/AppIcon.vue'
import SearchBar from '~/components/molecules/SearchBar.vue'
import { useAuth } from '~/composables/useAuth'
import { useLibraryStore } from '~/stores/library'
import { useUiStore } from '~/stores/ui'

const auth = useAuth()
const libraryStore = useLibraryStore()
const uiStore = useUiStore()
const route = useRoute()
const router = useRouter()

const searchQuery = ref('')
const isHome = computed(() => route.path === '/')
const showHeader = computed(() => !isHome.value || auth.isAuthenticated.value)
const menuOpen = computed(() => uiStore.mobileMenuOpen)
const watchlistCount = computed(() => libraryStore.watchlist.length)

onMounted(() => {
  if (!auth.initialized.value) {
    void auth.init()
  }
})

watch(
  () => route.fullPath,
  () => {
    uiStore.setMobileMenuOpen(false)
  },
)

watch(showHeader, (visible) => {
  if (!visible) {
    uiStore.setMobileMenuOpen(false)
  }
})

function handleSearchSubmit(query: string): void {
  const trimmed = query.trim()
  uiStore.setMobileMenuOpen(false)
  if (!trimmed) {
    void router.push('/filmler')
    return
  }
  void router.push({ path: '/arama', query: { q: trimmed } })
}

function openWatchlistDrawer(): void {
  uiStore.openModal('watchlist-drawer')
}

function openLogoutDialog(): void {
  uiStore.openModal('logout')
}

function toggleMenu(): void {
  uiStore.toggleMobileMenu()
}

function closeMenu(): void {
  uiStore.setMobileMenuOpen(false)
}
</script>

<template>
  <header
    v-if="showHeader"
    class="site-header"
    :class="{ 'over-hero': isHome, 'menu-open': menuOpen }"
    @keydown.esc="closeMenu"
  >
    <nav class="shell site-header__nav" aria-label="Ana gezinme">
      <NuxtLink to="/" class="site-header__brand" aria-label="filmkutusu ana sayfa">
        <svg class="site-header__brand-mark" viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <rect x="3" y="5" width="26" height="22" rx="6" stroke="currentColor" stroke-width="2.5" />
          <path d="M13 11.5 21 16l-8 4.5z" fill="currentColor" />
          <path d="M7 2h18M7 30h18" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
        </svg>
        <span class="site-header__brand-text">filmkutusu<span class="site-header__brand-dot">.</span></span>
      </NuxtLink>

      <div id="site-header-menu" class="site-header__menu" :class="{ 'is-open': menuOpen }">
        <div class="site-header__links">
          <NuxtLink
            to="/filmler"
            class="site-header__link"
            active-class="is-selected"
          >
            Filmler
          </NuxtLink>
          <NuxtLink
            to="/yorumlar"
            class="site-header__link"
            active-class="is-selected"
          >
            Yorumlar
          </NuxtLink>
        </div>

        <div class="site-header__search">
          <SearchBar
            v-model="searchQuery"
            variant="compact"
            placeholder="Bir film bul..."
            aria-label="Film ara"
            @submit="handleSearchSubmit"
          />
        </div>

        <div class="site-header__session">
          <template v-if="auth.isAuthenticated.value">
            <button
              type="button"
              class="site-header__icon-btn site-header__watchlist-btn"
              :aria-label="`İzleme listem (${watchlistCount} film)`"
              @click="openWatchlistDrawer"
            >
              <AppIcon name="bookmark" :size="18" />
              <span v-if="watchlistCount > 0" class="site-header__badge" aria-hidden="true">
                {{ watchlistCount }}
              </span>
              <span class="site-header__mobile-label">İzleme listem</span>
            </button>
            <NuxtLink
              to="/hesabim"
              class="site-header__icon-btn site-header__account-link"
              active-class="is-selected"
              aria-label="Hesabım"
              title="Hesabım"
            >
              <AppIcon name="user" :size="18" />
              <span class="site-header__mobile-label">Hesabım</span>
            </NuxtLink>
            <button
              type="button"
              class="site-header__icon-btn site-header__logout-mobile"
              aria-label="Çıkış yap"
              @click="openLogoutDialog"
            >
              <AppIcon name="logout" :size="18" />
              <span>Çıkış yap</span>
            </button>
          </template>
          <template v-else>
            <AppButton
              to="/kayit"
              variant="primary"
              size="compact"
              class="site-header__register"
            >
              <span>Hesap oluştur</span>
              <AppIcon name="arrow-up-right" :size="16" />
            </AppButton>
          </template>
        </div>
      </div>

      <div class="site-header__controls">
        <button
          v-if="auth.isAuthenticated.value"
          type="button"
          class="site-header__icon-btn site-header__logout-desktop"
          aria-label="Çıkış yap"
          title="Çıkış yap"
          @click="openLogoutDialog"
        >
          <AppIcon name="logout" :size="18" />
        </button>
        <NuxtLink
          v-else
          to="/giris"
          class="site-header__login-link"
          active-class="is-selected"
        >
          Giriş yap
        </NuxtLink>

        <button
          type="button"
          class="site-header__menu-toggle"
          :aria-expanded="menuOpen ? 'true' : 'false'"
          aria-controls="site-header-menu"
          :aria-label="menuOpen ? 'Menüyü kapat' : 'Menüyü aç'"
          @click="toggleMenu"
        >
          <AppIcon :name="menuOpen ? 'close' : 'menu'" :size="22" />
        </button>
      </div>
    </nav>
  </header>
</template>

<style scoped>
.site-header {
  position: sticky;
  top: 0;
  z-index: var(--z-header);
  width: 100%;
  min-height: var(--header-height);
  display: flex;
  align-items: center;
  background: rgba(18, 17, 16, 0.9);
  border-bottom: 1px solid var(--line-subtle);
  backdrop-filter: blur(14px);
  transition: background-color var(--motion-editorial), border-color var(--motion-editorial);
}

.site-header.over-hero {
  position: absolute;
  inset: 0 0 auto;
  background: linear-gradient(180deg, rgba(18, 17, 16, 0.86) 0%, rgba(18, 17, 16, 0.35) 70%, transparent 100%);
  border-bottom-color: transparent;
  backdrop-filter: none;
}

.site-header.over-hero :deep(.search-bar__input) {
  background: rgba(18, 17, 16, 0.48);
  backdrop-filter: blur(12px);
  border-color: rgba(255, 247, 237, 0.16);
}

.site-header.over-hero.menu-open {
  background: rgba(18, 17, 16, 0.96);
  border-bottom-color: var(--line-subtle);
}

.site-header__nav {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  padding-block: 14px;
}

.site-header__brand {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  min-height: var(--touch-secondary);
  color: var(--pearl);
  font-family: var(--font-heading);
  font-size: 20px;
  font-weight: 700;
  letter-spacing: -0.03em;
  white-space: nowrap;
  flex-shrink: 0;
  border-radius: var(--radius-sm);
}

.site-header__brand-mark {
  width: 28px;
  height: 28px;
  color: var(--accent);
  flex-shrink: 0;
  transition: transform var(--motion-editorial), color var(--motion-fast);
}

.site-header__brand-dot {
  color: var(--accent);
}

.site-header__menu {
  display: flex;
  align-items: center;
  gap: 18px;
  flex: 1 1 auto;
  justify-content: flex-end;
  min-width: 0;
}

.site-header__links {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-right: auto;
}

.site-header__link,
.site-header__login-link,
.site-header__account-link {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: var(--touch-secondary);
  padding: 8px 12px;
  border-radius: var(--radius-md);
  color: var(--text-soft);
  font-size: 13px;
  font-weight: 500;
  white-space: nowrap;
  transition: color var(--motion-fast), background-color var(--motion-fast), box-shadow var(--motion-fast);
}

.site-header__link::after {
  content: '';
  position: absolute;
  left: 12px;
  right: 12px;
  bottom: 6px;
  height: 2px;
  border-radius: var(--radius-pill);
  background: var(--accent);
  opacity: 0;
  transform: scaleX(0.4);
  transition: opacity var(--motion-editorial), transform var(--motion-editorial);
}

.site-header__link.is-selected {
  color: var(--pearl);
  background: rgba(255, 120, 84, 0.08);
  box-shadow: inset 0 0 0 1px rgba(255, 120, 84, 0.18);
}

.site-header__link.is-selected::after {
  opacity: 1;
  transform: scaleX(1);
}

.site-header__login-link.is-selected,
.site-header__account-link.is-selected {
  color: var(--pearl);
  background: rgba(255, 120, 84, 0.12);
  box-shadow: inset 0 0 0 1px rgba(255, 120, 84, 0.24);
}

.site-header__search {
  width: min(260px, 100%);
  min-width: 170px;
}

.site-header__session {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.site-header__controls {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.site-header__icon-btn {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-width: var(--touch-secondary);
  min-height: var(--touch-secondary);
  padding: 0 10px;
  border: 1px solid transparent;
  border-radius: var(--radius-md);
  background: transparent;
  color: var(--pearl);
  transition: background-color var(--motion-fast), border-color var(--motion-fast), color var(--motion-fast);
}

.site-header__account-link {
  padding: 0 10px;
}

.site-header__account-link.is-selected {
  color: var(--pearl);
  background: rgba(255, 247, 237, 0.1);
}

.site-header__badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  border-radius: var(--radius-pill);
  background: var(--accent);
  color: var(--on-accent);
  font-size: 11px;
  font-weight: 700;
  line-height: 1;
}

.site-header__mobile-label {
  display: none;
}

.site-header__logout-mobile {
  display: none;
}

.site-header__menu-toggle {
  display: none;
  align-items: center;
  justify-content: center;
  min-width: var(--touch-secondary);
  min-height: var(--touch-secondary);
  padding: 0;
  border: 1px solid var(--line-subtle);
  border-radius: var(--radius-md);
  background: var(--glass-bg);
  color: var(--pearl);
  backdrop-filter: blur(10px);
  transition: background-color var(--motion-fast), border-color var(--motion-fast);
}

@media (hover: hover) and (pointer: fine) {
  .site-header__brand:hover .site-header__brand-mark {
    transform: rotate(-6deg) scale(1.06);
    color: var(--accent-hover);
  }

  .site-header__link:hover,
  .site-header__login-link:hover,
  .site-header__account-link:hover,
  .site-header__icon-btn:hover {
    color: var(--pearl);
    background: rgba(255, 247, 237, 0.1);
  }

  .site-header__menu-toggle:hover {
    border-color: var(--line-hover);
    background: var(--surface-raised);
  }
}

@media (max-width: 1020px) {
  .site-header__search {
    width: 190px;
    min-width: 140px;
  }
}

@media (max-width: 860px) {
  .site-header {
    min-height: var(--header-height-mobile);
  }

  .site-header__nav {
    flex-wrap: wrap;
    gap: 12px;
    padding-block: 12px;
  }

  .site-header__menu-toggle {
    display: inline-flex;
  }

  .site-header__logout-desktop {
    display: none;
  }

  .site-header__menu {
    display: none;
    order: 3;
    width: 100%;
    flex-direction: column;
    align-items: stretch;
    gap: 12px;
    padding: 16px;
    border: 1px solid var(--line-subtle);
    border-radius: var(--radius-xl);
    background: var(--glass-bg-strong);
    backdrop-filter: blur(18px);
    box-shadow: var(--shadow-float);
  }

  .site-header__menu.is-open {
    display: flex;
  }

  .site-header__links {
    flex-direction: column;
    align-items: stretch;
    margin-right: 0;
  }

  .site-header__link::after {
    display: none;
  }

  .site-header__mobile-label {
    display: inline;
  }

  .site-header__link,
  .site-header__register {
    justify-content: flex-start;
    width: 100%;
    min-height: var(--touch-primary);
  }

  .site-header__search {
    width: 100%;
    min-width: 0;
  }

  .site-header__session {
    flex-direction: column;
    align-items: stretch;
  }

  .site-header__account-link,
  .site-header__watchlist-btn,
  .site-header__logout-mobile {
    display: inline-flex;
    justify-content: flex-start;
    width: 100%;
    min-height: var(--touch-primary);
    padding: 0 14px;
    border-color: var(--line-subtle);
  }

  .site-header__watchlist-btn .site-header__badge {
    order: 3;
    margin-left: auto;
  }
}

@media (prefers-reduced-motion: reduce) {
  .site-header,
  .site-header__brand-mark,
  .site-header__link,
  .site-header__link::after,
  .site-header__login-link,
  .site-header__account-link,
  .site-header__icon-btn,
  .site-header__menu-toggle {
    transition: none;
  }
}
</style>
