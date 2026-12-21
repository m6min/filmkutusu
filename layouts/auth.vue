<script setup lang="ts">
import ToastContainer from '~/components/organisms/ToastContainer.vue'
</script>

<template>
  <div class="layout-auth">
    <a href="#main-content" class="skip-link">İçeriğe atla</a>
    <header class="layout-auth__header">
      <div class="shell layout-auth__inner">
        <NuxtLink to="/" class="layout-auth__brand" aria-label="filmkutusu ana sayfa">
          <svg class="layout-auth__mark" viewBox="0 0 32 32" fill="none" aria-hidden="true">
            <rect x="3" y="5" width="26" height="22" rx="6" stroke="currentColor" stroke-width="2.5" />
            <path d="M13 11.5 21 16l-8 4.5z" fill="currentColor" />
            <path d="M7 2h18M7 30h18" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
          </svg>
          <span>filmkutusu<span class="layout-auth__dot">.</span></span>
        </NuxtLink>

        <NuxtLink to="/filmler" class="layout-auth__back">
          Filmlere dön
        </NuxtLink>
      </div>
    </header>

    <main id="main-content" class="layout-auth__main" tabindex="-1">
      <div class="layout-auth__glow" aria-hidden="true" />
      <div class="layout-auth__card">
        <slot />
      </div>
    </main>

    <footer class="layout-auth__footer">
      <nav class="layout-auth__footer-nav" aria-label="Alt bağlantılar">
        <NuxtLink to="/gizlilik" class="layout-auth__footer-link">Gizlilik</NuxtLink>
        <span class="layout-auth__footer-sep" aria-hidden="true">·</span>
        <NuxtLink to="/kullanim-kosullari" class="layout-auth__footer-link">Kullanım Koşulları</NuxtLink>
        <span class="layout-auth__footer-sep" aria-hidden="true">·</span>
        <NuxtLink to="/" class="layout-auth__footer-link">filmkutusu</NuxtLink>
      </nav>
    </footer>

    <ToastContainer />
  </div>
</template>

<style scoped>
.layout-auth {
  position: relative;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background:
    radial-gradient(circle at 20% 0%, rgba(255, 120, 84, 0.12), transparent 45%),
    var(--ink);
}

.layout-auth::before {
  content: '';
  position: absolute;
  inset: 0 0 auto;
  height: 3px;
  background: var(--priority);
  pointer-events: none;
}

.layout-auth__header {
  padding-block: 20px;
}

.layout-auth__inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.layout-auth__brand {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  min-height: var(--touch-secondary);
  color: var(--pearl);
  font-family: var(--font-heading);
  font-size: 20px;
  font-weight: 700;
  letter-spacing: -0.03em;
}

.layout-auth__mark {
  width: 28px;
  height: 28px;
  color: var(--accent);
}

.layout-auth__dot {
  color: var(--accent);
}

.layout-auth__back {
  display: inline-flex;
  align-items: center;
  min-height: var(--touch-secondary);
  padding: 6px 12px;
  border-radius: var(--radius-md);
  color: var(--muted);
  font-size: 13px;
}

.layout-auth__back:hover {
  background: var(--surface);
  color: var(--pearl);
}

.layout-auth__main {
  position: relative;
  flex: 1 0 auto;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px 18px 40px;
  overflow: hidden;
}

.layout-auth__glow {
  position: absolute;
  top: 50%;
  left: 50%;
  width: min(640px, 120vw);
  height: min(520px, 90vw);
  transform: translate(-50%, -52%);
  border-radius: 50%;
  background: radial-gradient(
    circle,
    rgba(255, 120, 84, 0.14) 0%,
    rgba(188, 61, 58, 0.06) 42%,
    transparent 72%
  );
  pointer-events: none;
  z-index: 0;
}

.layout-auth__card {
  position: relative;
  z-index: 1;
  width: min(460px, 100%);
  padding: 34px 30px;
  border: 1px solid var(--line-subtle);
  border-radius: var(--radius-xl);
  background: var(--surface);
  box-shadow: var(--shadow-modal);
}

.layout-auth__footer {
  padding: 16px 18px 28px;
}

.layout-auth__footer-nav {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.layout-auth__footer-link {
  display: inline-flex;
  align-items: center;
  min-height: var(--touch-secondary);
  padding: 0 6px;
  border-radius: var(--radius-xs);
  color: var(--muted);
  font-size: 12px;
  text-decoration: none;
  transition: color var(--motion-fast);
}

.layout-auth__footer-link:hover {
  color: var(--pearl);
}

.layout-auth__footer-link:focus-visible {
  outline: 2px solid var(--focus-ring);
  outline-offset: 2px;
}

.layout-auth__footer-sep {
  color: var(--line);
  font-size: 12px;
  user-select: none;
}

@media (max-width: 480px) {
  .layout-auth__card {
    padding: 24px 20px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .layout-auth__footer-link {
    transition: none;
  }
}
</style>
