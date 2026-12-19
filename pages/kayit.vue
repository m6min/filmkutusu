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
import {
  validateEmailField,
  validatePasswordField,
  validateRequiredText,
  validateUsernameField,
} from '~/utils/validators'

definePageMeta({
  layout: 'auth',
  middleware: ['guest'],
})

useHead({
  title: 'Kayıt ol — filmkutusu',
})

const auth = useAuth()
const toast = useToast()

const form = ref({
  displayName: '',
  username: '',
  email: '',
  password: '',
  passwordConfirm: '',
})

const { errors, validateField, validateAll, clearFieldError } = useFormValidation(form, {
  displayName: (value) => validateRequiredText(value, 'Ad soyad', 2, 60),
  username: (value) => validateUsernameField(value),
  email: (value) => validateEmailField(value),
  password: (value) => validatePasswordField(value, 6),
  passwordConfirm: (value, values) => {
    if (!value.trim()) {
      return 'Şifre tekrarı zorunludur.'
    }
    if (value !== values.password) {
      return 'Şifreler birbiriyle eşleşmiyor.'
    }
    return undefined
  },
})

async function handleSubmit(): Promise<void> {
  auth.clearError()
  if (!validateAll()) {
    return
  }

  const ok = await auth.register({
    displayName: form.value.displayName,
    username: form.value.username,
    email: form.value.email,
    password: form.value.password,
  })
  if (!ok) {
    return
  }

  toast.success('Hesabın oluşturuldu, hoş geldin!')
  await navigateTo('/hesabim')
}
</script>

<template>
  <section class="auth-page" aria-labelledby="register-heading">
    <header class="auth-page__header">
      <AppHeading id="register-heading" :level="1" visual-size="lg">
        Kayıt ol
      </AppHeading>
      <p class="auth-page__subtitle">
        Kendi film kutunu oluştur, izlediklerini puanla ve listelerini düzenle.
      </p>
    </header>

    <AppAlert
      v-if="auth.error.value"
      tone="error"
      :message="auth.error.value"
    />

    <form class="auth-page__form" novalidate @submit.prevent="handleSubmit">
      <FormField
        label="Ad soyad"
        for="register-name"
        :error="errors.displayName"
        required
      >
        <template #default="{ id, describedBy, invalid }">
          <AppInput
            :id="id"
            v-model="form.displayName"
            name="displayName"
            autocomplete="name"
            placeholder="Deniz Kaya"
            :maxlength="60"
            :aria-describedby="describedBy"
            :invalid="invalid"
            :disabled="auth.loading.value"
            @update:model-value="clearFieldError('displayName')"
            @blur="validateField('displayName')"
          />
        </template>
      </FormField>

      <FormField
        label="Kullanıcı adı"
        for="register-username"
        hint="3-24 karakter; harf, rakam, nokta, alt çizgi veya tire kullanabilirsin."
        :error="errors.username"
        required
      >
        <template #default="{ id, describedBy, invalid }">
          <AppInput
            :id="id"
            v-model="form.username"
            name="username"
            autocomplete="username"
            placeholder="deniz.kaya"
            :maxlength="24"
            :aria-describedby="describedBy"
            :invalid="invalid"
            :disabled="auth.loading.value"
            @update:model-value="clearFieldError('username')"
            @blur="validateField('username')"
          />
        </template>
      </FormField>

      <FormField
        label="E-posta adresi"
        for="register-email"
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
        for="register-password"
        :error="errors.password"
        required
      >
        <template #default="{ id, describedBy, invalid }">
          <PasswordField
            :id="id"
            v-model="form.password"
            name="password"
            autocomplete="new-password"
            placeholder="En az 6 karakter"
            :aria-describedby="describedBy"
            :invalid="invalid"
            :disabled="auth.loading.value"
            @update:model-value="clearFieldError('password')"
            @blur="validateField('password')"
          />
        </template>
      </FormField>

      <FormField
        label="Şifre tekrar"
        for="register-password-confirm"
        :error="errors.passwordConfirm"
        required
      >
        <template #default="{ id, describedBy, invalid }">
          <PasswordField
            :id="id"
            v-model="form.passwordConfirm"
            name="passwordConfirm"
            autocomplete="new-password"
            placeholder="Şifreni tekrar gir"
            :aria-describedby="describedBy"
            :invalid="invalid"
            :disabled="auth.loading.value"
            @update:model-value="clearFieldError('passwordConfirm')"
            @blur="validateField('passwordConfirm')"
          />
        </template>
      </FormField>

      <AppButton
        type="submit"
        variant="primary"
        block
        :loading="auth.loading.value"
      >
        Hesap oluştur
      </AppButton>
    </form>

    <p class="auth-page__footer">
      Zaten hesabın var mı?
      <NuxtLink to="/giris" class="auth-page__link auth-page__link--accent">
        Giriş yap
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
