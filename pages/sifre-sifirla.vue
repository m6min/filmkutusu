<script setup lang="ts">
import { ref } from 'vue'
import AppAlert from '~/components/atoms/AppAlert.vue'
import AppButton from '~/components/atoms/AppButton.vue'
import AppHeading from '~/components/atoms/AppHeading.vue'
import AppInput from '~/components/atoms/AppInput.vue'
import FormField from '~/components/molecules/FormField.vue'
import { useAuth } from '~/composables/useAuth'
import { useFormValidation } from '~/composables/useFormValidation'
import { validateEmailField } from '~/utils/validators'

definePageMeta({
  layout: 'auth',
  middleware: ['guest'],
})

useHead({
  title: 'Şifre sıfırla — filmkutusu',
})

const auth = useAuth()
const sent = ref(false)

const form = ref({
  email: '',
})

const { errors, validateField, validateAll, clearFieldError } = useFormValidation(form, {
  email: (value) => validateEmailField(value),
})

async function handleSubmit(): Promise<void> {
  auth.clearError()
  sent.value = false
  if (!validateAll()) {
    return
  }

  const ok = await auth.resetPassword(form.value.email)
  if (ok) {
    sent.value = true
  }
}
</script>

<template>
  <section class="auth-page" aria-labelledby="reset-heading">
    <header class="auth-page__header">
      <AppHeading id="reset-heading" :level="1" visual-size="lg" eyebrow="Hesap kurtarma">
        Şifre sıfırla
      </AppHeading>
      <p class="auth-page__subtitle">
        Hesabına bağlı e-posta adresini gir; şifre sıfırlama bağlantısını hemen gönderelim.
      </p>
    </header>

    <AppAlert
      v-if="auth.error.value"
      tone="error"
      :message="auth.error.value"
    />

    <AppAlert
      v-if="sent"
      tone="success"
      title="Bağlantı gönderildi"
      message="E-posta kutunu kontrol et. Gelen bağlantı üzerinden yeni şifreni belirleyebilirsin."
    />

    <form v-if="!sent" class="auth-page__form" novalidate @submit.prevent="handleSubmit">
      <FormField
        label="E-posta adresi"
        for="reset-email"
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

      <AppButton
        type="submit"
        variant="primary"
        block
        :loading="auth.loading.value"
      >
        Sıfırlama bağlantısı gönder
      </AppButton>
    </form>

    <div v-else class="auth-page__done">
      <AppButton variant="primary" block to="/giris">
        Giriş sayfasına dön
      </AppButton>
    </div>

    <p v-if="!sent" class="auth-page__footer">
      Şifreni hatırladın mı?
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

.auth-page__form,
.auth-page__done {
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
