<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import AppAlert from '~/components/atoms/AppAlert.vue'
import AppAvatar from '~/components/atoms/AppAvatar.vue'
import AppButton from '~/components/atoms/AppButton.vue'
import AppHeading from '~/components/atoms/AppHeading.vue'
import AppInput from '~/components/atoms/AppInput.vue'
import AppTextarea from '~/components/atoms/AppTextarea.vue'
import FormField from '~/components/molecules/FormField.vue'
import StatCard from '~/components/molecules/StatCard.vue'
import { useAuth } from '~/composables/useAuth'
import { useFormValidation } from '~/composables/useFormValidation'
import { useLibrary } from '~/composables/useLibrary'
import { useToast } from '~/composables/useToast'
import { formatRating } from '~/utils/format'
import { validateRequiredText, validateUsernameField } from '~/utils/validators'

useHead({
  title: 'Hesabım — filmkutusu',
})

const auth = useAuth()
const library = useLibrary()
const toast = useToast()

const form = ref({
  displayName: '',
  username: '',
  bio: '',
})

const saving = ref(false)
const saveError = ref<string | null>(null)

const { errors, validateField, validateAll, clearFieldError } = useFormValidation(form, {
  displayName: (value) => validateRequiredText(value, 'Ad soyad', 2, 60),
  username: (value) => validateUsernameField(value),
  bio: (value) =>
    value.trim().length > 240 ? 'Biyografi en fazla 240 karakter olabilir.' : undefined,
})

watch(
  () => auth.profile.value,
  (nextProfile) => {
    if (!nextProfile) return
    form.value = {
      displayName: nextProfile.displayName,
      username: nextProfile.username,
      bio: nextProfile.bio,
    }
  },
  { immediate: true },
)

const formattedAverage = computed(() => {
  const avg = library.stats.value.averageRating
  return avg === null ? '—' : formatRating(avg)
})

const memberName = computed(() => auth.profile.value?.displayName || 'Sinefil')
const memberUsername = computed(() => auth.profile.value?.username || '')

async function handleSaveProfile(): Promise<void> {
  saveError.value = null
  auth.clearError()
  if (!validateAll()) {
    return
  }

  saving.value = true
  try {
    const ok = await auth.updateUserProfile({
      displayName: form.value.displayName,
      username: form.value.username,
      bio: form.value.bio,
    })
    if (ok) {
      toast.success('Profil bilgilerin güncellendi.')
    } else {
      const msg = auth.error.value || 'Profil güncellenirken bir hata oluştu.'
      saveError.value = msg
      toast.error(msg)
    }
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <div class="account-overview">
    <header class="account-overview__header">
      <AppAvatar :name="memberName" size="lg" />
      <div class="account-overview__identity">
        <AppHeading :level="1" visual-size="lg">{{ memberName }}</AppHeading>
        <p v-if="memberUsername" class="account-overview__handle">@{{ memberUsername }}</p>
        <p v-if="auth.userEmail.value" class="account-overview__email">{{ auth.userEmail.value }}</p>
      </div>
    </header>

    <section class="account-overview__stats" aria-label="İstatistikler">
      <StatCard
        label="İzlenen film"
        :value="library.stats.value.watchedCount"
        icon="check"
      />
      <StatCard
        label="İzleme listesi"
        :value="library.stats.value.watchlistCount"
        icon="bookmark"
      />
      <StatCard
        label="Yorum"
        :value="library.stats.value.reviewCount"
        icon="edit"
      />
      <StatCard
        label="Ortalama puan"
        :value="formattedAverage"
        icon="star"
      />
      <StatCard
        label="Liste"
        :value="library.stats.value.listCount"
        icon="list"
      />
    </section>

    <section class="account-overview__panel" aria-labelledby="profile-form-heading">
      <div class="account-overview__panel-head">
        <AppHeading id="profile-form-heading" :level="2" visual-size="md">
          Profil bilgileri
        </AppHeading>
        <p class="account-overview__hint">
          Görünen adını, kullanıcı adını ve kısa biyografini buradan güncelleyebilirsin.
        </p>
      </div>

      <AppAlert v-if="saveError" tone="error" :message="saveError" />

      <form class="account-overview__form" novalidate @submit.prevent="handleSaveProfile">
        <div class="account-overview__row">
          <FormField
            label="Ad soyad"
            for="profile-display-name"
            :error="errors.displayName"
            required
          >
            <template #default="{ id, describedBy, invalid }">
              <AppInput
                :id="id"
                v-model="form.displayName"
                name="displayName"
                :maxlength="60"
                :aria-describedby="describedBy"
                :invalid="invalid"
                :disabled="saving"
                @update:model-value="clearFieldError('displayName')"
                @blur="validateField('displayName')"
              />
            </template>
          </FormField>

          <FormField
            label="Kullanıcı adı"
            for="profile-username"
            :error="errors.username"
            required
          >
            <template #default="{ id, describedBy, invalid }">
              <AppInput
                :id="id"
                v-model="form.username"
                name="username"
                :maxlength="24"
                :aria-describedby="describedBy"
                :invalid="invalid"
                :disabled="saving"
                @update:model-value="clearFieldError('username')"
                @blur="validateField('username')"
              />
            </template>
          </FormField>
        </div>

        <FormField
          label="Biyografi"
          for="profile-bio"
          hint="En fazla 240 karakter."
          :error="errors.bio"
        >
          <template #default="{ id, describedBy, invalid }">
            <AppTextarea
              :id="id"
              v-model="form.bio"
              name="bio"
              :rows="3"
              :maxlength="240"
              placeholder="Sinema zevkinden veya favori yönetmenlerinden kısaca bahset..."
              :aria-describedby="describedBy"
              :invalid="invalid"
              :disabled="saving"
              @update:model-value="clearFieldError('bio')"
              @blur="validateField('bio')"
            />
          </template>
        </FormField>

        <div class="account-overview__actions">
          <AppButton type="submit" variant="primary" :loading="saving">
            Değişiklikleri kaydet
          </AppButton>
        </div>
      </form>
    </section>
  </div>
</template>

<style scoped>
.account-overview {
  display: flex;
  flex-direction: column;
  gap: 28px;
}

.account-overview__header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 18px;
}

.account-overview__identity {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.account-overview__handle {
  margin: 0;
  color: var(--accent-soft);
  font-size: 14px;
  font-weight: 500;
}

.account-overview__email {
  margin: 0;
  color: var(--muted);
  font-size: 13px;
  overflow-wrap: anywhere;
}

.account-overview__stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 14px;
}

.account-overview__panel {
  display: flex;
  flex-direction: column;
  gap: 18px;
  padding: 24px;
  border: 1px solid var(--line);
  border-radius: var(--radius-lg);
  background: var(--surface);
}

.account-overview__panel-head {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.account-overview__hint {
  margin: 0;
  color: var(--muted);
  font-size: 13px;
  line-height: 1.5;
}

.account-overview__form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.account-overview__row {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

.account-overview__actions {
  display: flex;
  justify-content: flex-end;
}

@media (max-width: 680px) {
  .account-overview__panel {
    padding: 18px;
  }

  .account-overview__row {
    grid-template-columns: 1fr;
  }

  .account-overview__actions :deep(.app-button) {
    width: 100%;
  }
}
</style>
