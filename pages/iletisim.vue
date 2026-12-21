<script setup lang="ts">
import { ref } from 'vue'
import AppAlert from '~/components/atoms/AppAlert.vue'
import AppButton from '~/components/atoms/AppButton.vue'
import AppHeading from '~/components/atoms/AppHeading.vue'
import AppInput from '~/components/atoms/AppInput.vue'
import AppSelect from '~/components/atoms/AppSelect.vue'
import AppTextarea from '~/components/atoms/AppTextarea.vue'
import FormField from '~/components/molecules/FormField.vue'
import type { SelectOption } from '~/types'
import { validateEmailField, validateRequiredText } from '~/utils/validators'

definePageMeta({
  layout: 'info',
})

useSeoMeta({
  title: 'İletişim - filmkutusu',
  description:
    'filmkutusu ekibine öneri, katalog bildirimi, teknik destek veya geri bildirim için iletişim formundan ulaşın.',
  ogTitle: 'İletişim - filmkutusu',
  ogDescription:
    'Öneri, hata bildirimi ve destek talepleriniz için filmkutusu iletişim sayfası.',
  ogType: 'website',
})

type ContactFormValues = {
  fullName: string
  email: string
  subject: string
  message: string
}

const subjectOptions: SelectOption[] = [
  { value: 'genel', label: 'Genel soru' },
  { value: 'oneri', label: 'Özellik önerisi' },
  { value: 'katalog', label: 'Film veya katalog bildirimi' },
  { value: 'destek', label: 'Teknik destek' },
  { value: 'diger', label: 'Diğer' },
]

const toast = useToast()

const form = ref<ContactFormValues>({
  fullName: '',
  email: '',
  subject: '',
  message: '',
})

const submitted = ref(false)
const submittedSummary = ref('')

const { errors, validateField, validateAll, clearFieldError, resetValidation } =
  useFormValidation<ContactFormValues>(form, {
    fullName: (value) => validateRequiredText(value, 'Ad soyad', 2, 80),
    email: (value) => validateEmailField(value),
    subject: (value) => validateRequiredText(value, 'Konu', 1, 60),
    message: (value) => validateRequiredText(value, 'Mesaj', 10, 2000),
  })

function handleFieldInput<K extends keyof ContactFormValues>(field: K): void {
  if (submitted.value) {
    submitted.value = false
  }
  clearFieldError(field)
}

function handleSubmit(): void {
  submitted.value = false

  if (!validateAll()) {
    return
  }

  const selectedLabel =
    subjectOptions.find((option) => option.value === form.value.subject)?.label ??
    'Mesajınız'

  submittedSummary.value = `${form.value.fullName.trim()}, "${selectedLabel}" konulu mesajınız alındı. İnceledikten sonra ${form.value.email.trim()} adresine dönüş yapılacaktır.`
  submitted.value = true

  toast.success('Mesajınız başarıyla alındı.', 'İletişim formu')

  form.value = {
    fullName: '',
    email: '',
    subject: '',
    message: '',
  }
  resetValidation()
}
</script>

<template>
  <article class="contact-page">
    <header class="contact-page__header">
      <AppHeading :level="1" visual-size="xl" eyebrow="İletişim">Bize ulaşın</AppHeading>
      <p class="contact-page__lead">
        Önerileriniz, film kataloğuyla ilgili düzeltme talepleriniz veya karşılaştığınız
        bir sorun için aşağıdaki formu doldurabilirsiniz.
      </p>
    </header>

    <AppAlert
      v-if="submitted"
      tone="success"
      title="Mesajınız alındı"
      :message="submittedSummary"
      dismissible
      @dismiss="submitted = false"
    />

    <form class="contact-form" novalidate @submit.prevent="handleSubmit">
      <div class="contact-form__row">
        <FormField
          v-slot="{ id, describedBy, invalid }"
          label="Ad soyad"
          for="contact-fullname"
          :error="errors.fullName"
          required
        >
          <AppInput
            :id="id"
            v-model="form.fullName"
            name="fullName"
            type="text"
            autocomplete="name"
            placeholder="Adınız ve soyadınız"
            :maxlength="80"
            :aria-describedby="describedBy"
            :invalid="invalid"
            required
            @update:model-value="handleFieldInput('fullName')"
            @blur="validateField('fullName')"
          />
        </FormField>

        <FormField
          v-slot="{ id, describedBy, invalid }"
          label="E-posta"
          for="contact-email"
          :error="errors.email"
          required
        >
          <AppInput
            :id="id"
            v-model="form.email"
            name="email"
            type="email"
            autocomplete="email"
            inputmode="email"
            placeholder="ornek@eposta.com"
            :aria-describedby="describedBy"
            :invalid="invalid"
            required
            @update:model-value="handleFieldInput('email')"
            @blur="validateField('email')"
          />
        </FormField>
      </div>

      <FormField
        v-slot="{ id, describedBy, invalid }"
        label="Konu"
        for="contact-subject"
        :error="errors.subject"
        required
      >
        <AppSelect
          :id="id"
          v-model="form.subject"
          name="subject"
          :options="subjectOptions"
          placeholder="Bir konu seçin"
          :aria-describedby="describedBy"
          :invalid="invalid"
          required
          @change="handleFieldInput('subject')"
          @blur="validateField('subject')"
        />
      </FormField>

      <FormField
        v-slot="{ id, describedBy, invalid }"
        label="Mesajınız"
        for="contact-message"
        :hint="`En az 10, en fazla 2000 karakter. (${form.message.length} / 2000)`"
        :error="errors.message"
        required
      >
        <AppTextarea
          :id="id"
          v-model="form.message"
          name="message"
          :rows="6"
          :maxlength="2000"
          placeholder="Düşüncelerinizi veya bildiriminizi yazın..."
          :aria-describedby="describedBy"
          :invalid="invalid"
          required
          @update:model-value="handleFieldInput('message')"
          @blur="validateField('message')"
        />
      </FormField>

      <div class="contact-form__actions">
        <AppButton type="submit" variant="primary">Mesajı gönder</AppButton>
        <AppButton to="/sss" variant="secondary">Önce SSS'ye göz at</AppButton>
      </div>

      <p class="contact-form__note">
        Not: Bu form şu an istemci tarafında doğrulama ve bildirim akışıyla çalışır;
        sunucuya e-posta gönderimi yapılmaz.
      </p>
    </form>
  </article>
</template>

<style scoped>
.contact-page {
  display: flex;
  flex-direction: column;
  gap: var(--space-8);
}

.contact-page__header {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.contact-page__lead {
  margin: 0;
  color: var(--text-soft);
  font-size: 16px;
  line-height: 1.7;
}

.contact-form {
  display: flex;
  flex-direction: column;
  gap: var(--space-5);
  padding: var(--space-6);
  margin-bottom: var(--space-6);
  border: 1px solid var(--line);
  border-radius: var(--radius-lg);
  background: var(--surface);
}

.contact-form__row {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-4);
}

.contact-form__actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-3);
  padding-top: var(--space-2);
}

.contact-form__note {
  margin: 0;
  padding: 12px 16px;
  border: 1px solid var(--line-subtle);
  border-left: 3px solid var(--accent);
  border-radius: 0 var(--radius-sm) var(--radius-sm) 0;
  background: var(--surface-raised);
  color: var(--muted);
  font-size: 13px;
  line-height: 1.6;
}

@media (max-width: 640px) {
  .contact-form {
    padding: var(--space-5);
  }

  .contact-form__row {
    grid-template-columns: 1fr;
  }
}
</style>
