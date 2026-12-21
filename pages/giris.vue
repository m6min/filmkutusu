<script setup lang="ts">
import { ref } from 'vue'
import AppAlert from '~/components/atoms/AppAlert.vue'
import AppButton from '~/components/atoms/AppButton.vue'
import AppHeading from '~/components/atoms/AppHeading.vue'
import AppInput from '~/components/atoms/AppInput.vue'
import FormField from '~/components/molecules/FormField.vue'
import PasswordField from '~/components/molecules/PasswordField.vue'
import { useAuth } from '~/composables/useAuth'
import { useFormValidation } from '~/composables/useFormValidation'
import { useToast } from '~/composables/useToast'
import { validateEmailField, validatePasswordField } from '~/utils/validators'

definePageMeta({
  layout: 'auth',
  middleware: ['guest'],
})

useHead({
  title: 'Giriş yap — filmkutusu',
})

const auth = useAuth()
const toast = useToast()
const route = useRoute()

const form = ref({
  email: '',
  password: '',
})

const { errors, validateField, validateAll, clearFieldError } = useFormValidation(form, {
  email: (value) => validateEmailField(value),
  password: (value) => validatePasswordField(value),
})

function resolveSafeRedirect(raw: unknown): string {
  const candidate = typeof raw === 'string' ? raw : ''
  if (candidate.startsWith('/') && !candidate.startsWith('//') && !candidate.startsWith('/\\')) {
    return candidate
  }
  return '/hesabim'
}

async function handleSubmit(): Promise<void> {
  auth.clearError()
  if (!validateAll()) {
    return
  }

  const ok = await auth.login(form.value.email, form.value.password)
  if (!ok) {
    return
  }

  toast.success('Tekrar hoş geldin!')
  await navigateTo(resolveSafeRedirect(route.query.redirect))
}
</script>

<template>
  <section class="auth-page" aria-labelledby="login-heading">
    <header class="auth-page__header">
      <AppHeading id="login-heading" :level="1" visual-size="lg" eyebrow="Tekrar hoş geldin">
        Giriş yap
      </AppHeading>
      <p class="auth-page__subtitle">
        İzleme listene, günlüğüne ve yorumlarına ulaşmak için hesabına giriş yap.
      </p>
    </header>

    <AppAlert
      v-if="auth.error.value"
      tone="error"
      :message="auth.error.value"
    />

    <form class="auth-page__form" novalidate @submit.prevent="handleSubmit">
      <FormField
        label="E-posta adresi"
        for="login-email"
        :error="errors.email"
        required
      >
        <template #default="{ id, describedBy, invalid }">
          <AppInput
            :id="id"
            v-model="form.email"
            type="email"
            name="email"
            autocomplete="email"
            placeholder="ornek@eposta.com"
            :aria-describedby="describedBy"
            :invalid="invalid"
            :disabled="auth.loading.value"
            @update:model-value="clearFieldError('email')"
            @blur="validateField('email')"
          />
        </template>
      </FormField>

      <FormField
        label="Şifre"
        for="login-password"
        :error="errors.password"
        required
      >
        <template #default="{ id, describedBy, invalid }">
          <PasswordField
            :id="id"
            v-model="form.password"
            name="password"
            autocomplete="current-password"
            placeholder="En az 6 karakter"
            :aria-describedby="describedBy"
            :invalid="invalid"
            :disabled="auth.loading.value"
            @update:model-value="clearFieldError('password')"
            @blur="validateField('password')"
          />
        </template>
      </FormField>

      <div class="auth-page__utility">
        <NuxtLink to="/sifre-sifirla" class="auth-page__link">
          Şifremi unuttum
        </NuxtLink>
      </div>

      <AppButton
        type="submit"
        variant="primary"
        block
        :loading="auth.loading.value"
      >
        Giriş yap
      </AppButton>
    </form>

    <p class="auth-page__footer">
      Hesabın yok mu?
      <NuxtLink to="/kayit" class="auth-page__link auth-page__link--accent">
        Kayıt ol
      </NuxtLink>
    </p>
  </section>
</template>

<style scoped>
.auth-page {
  display: flex;
  flex-direction: column;
  gap: 22px;
}

.auth-page__header {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.auth-page__subtitle {
  margin: 0;
  color: var(--muted);
  font-size: 14px;
  line-height: 1.55;
}

.auth-page__form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.auth-page__utility {
  display: flex;
  justify-content: flex-end;
  margin-top: -4px;
}

.auth-page__link {
  display: inline-flex;
  align-items: center;
  min-height: var(--touch-secondary);
  color: var(--text-soft);
  font-size: 13px;
  font-weight: 500;
  text-decoration: none;
  border-radius: var(--radius-xs);
}

.auth-page__link:hover {
  color: var(--pearl);
}

.auth-page__link:focus-visible {
  outline: 2px solid var(--focus-ring);
  outline-offset: 2px;
}

.auth-page__link--accent {
  color: var(--accent-soft);
}

.auth-page__link--accent:hover {
  color: var(--accent);
}

.auth-page__footer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 6px;
  margin: 0;
  padding-top: 16px;
  border-top: 1px solid var(--line);
  color: var(--muted);
  font-size: 13px;
}
</style>
