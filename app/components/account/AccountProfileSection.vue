<template>
  <div class="space-y-6">
    <!-- Tarjeta 1: Información Personal -->
    <section class="theme-card p-6 sm:p-8 space-y-6">
      <div class="border-b border-outline-variant/20 pb-4 space-y-1">
        <span class="font-label-caps text-[10px] uppercase tracking-[0.18em] text-primary block">
          Datos Personales
        </span>
        <h2 class="font-headline-md text-2xl text-on-surface font-normal">
          Información de Mi Perfil
        </h2>
        <p class="text-xs text-silver-muted">
          Mantén actualizados tu nombre, correo electrónico y teléfono de contacto.
        </p>
      </div>

      <!-- Foto de Perfil -->
      <div class="flex items-center gap-5">
        <div class="relative">
          <UserAvatar :src="authStore.user?.avatar_url" :name="authStore.user?.name" size="lg" />
          <label
            class="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-primary text-on-primary flex items-center justify-center cursor-pointer border-2 border-surface-container-low"
            :class="isUploadingAvatar ? 'opacity-60 pointer-events-none' : ''"
          >
            <span class="material-symbols-outlined text-sm">
              {{ isUploadingAvatar ? 'hourglass_empty' : 'photo_camera' }}
            </span>
            <input type="file" accept="image/*" class="sr-only" @change="onAvatarSelected" />
          </label>
        </div>
        <div class="space-y-1">
          <p class="text-xs text-silver-muted">Foto de perfil visible en tu cuenta.</p>
          <button
            v-if="authStore.user?.avatar_url"
            type="button"
            class="text-[11px] text-error hover:underline"
            @click="onDeleteAvatar"
          >
            Quitar foto
          </button>
          <p v-if="avatarError" class="text-[11px] text-error">{{ avatarError }}</p>
        </div>
      </div>

      <div
        v-if="profileSuccess"
        class="rounded-lg p-3.5 bg-primary/15 border border-primary/40 text-primary text-xs flex items-center gap-2.5"
      >
        <span class="material-symbols-outlined text-base shrink-0">check_circle</span>
        <span class="flex-1">{{ profileSuccess }}</span>
      </div>

      <div
        v-if="profileError"
        class="rounded-lg p-3.5 bg-error-container/30 border border-error/40 text-error text-xs flex items-center gap-2.5"
      >
        <span class="material-symbols-outlined text-base shrink-0">error</span>
        <span class="flex-1">{{ profileError }}</span>
      </div>

      <VeeForm
        :validation-schema="profileSchema"
        :initial-values="profileInitialValues"
        class="grid grid-cols-1 sm:grid-cols-2 gap-4"
        @submit="onSaveProfile"
      >
        <div class="sm:col-span-2 space-y-1.5">
          <label class="block font-label-caps text-label-caps text-outline uppercase tracking-wider" for="prof-name">
            Nombre Completo <span class="text-primary">*</span>
          </label>
          <VeeField v-slot="{ field, errorMessage }" name="name">
            <input
              id="prof-name"
              v-bind="field"
              type="text"
              autocomplete="name"
              placeholder="Tu nombre completo"
              :disabled="isSavingProfile"
              class="theme-input"
              :class="errorMessage ? 'border-error focus:border-error focus:ring-error' : ''"
            />
          </VeeField>
          <VeeErrorMessage name="name" class="block text-[11px] text-error pt-0.5" />
        </div>

        <div class="space-y-1.5">
          <label class="block font-label-caps text-label-caps text-outline uppercase tracking-wider" for="prof-email">
            Correo Electrónico <span class="text-primary">*</span>
          </label>
          <VeeField v-slot="{ field, errorMessage }" name="email">
            <input
              id="prof-email"
              v-bind="field"
              type="email"
              autocomplete="email"
              placeholder="tu@correo.com"
              :disabled="isSavingProfile"
              class="theme-input"
              :class="errorMessage ? 'border-error focus:border-error focus:ring-error' : ''"
            />
          </VeeField>
          <VeeErrorMessage name="email" class="block text-[11px] text-error pt-0.5" />
        </div>

        <div class="space-y-1.5">
          <label class="block font-label-caps text-label-caps text-outline uppercase tracking-wider" for="prof-phone">
            Teléfono Móvil (10 dígitos)
          </label>
          <VeeField v-slot="{ field, errorMessage, handleChange, handleBlur }" name="phone">
            <input
              id="prof-phone"
              :name="field.name"
              :value="field.value ?? ''"
              type="tel"
              inputmode="numeric"
              maxlength="10"
              autocomplete="tel"
              placeholder="9611234567"
              :disabled="isSavingProfile"
              class="theme-input"
              :class="errorMessage ? 'border-error focus:border-error focus:ring-error' : ''"
              @keydown="blockNonDigitKeys"
              @input="sanitizeDigits($event, handleChange, 10)"
              @blur="handleBlur"
            />
          </VeeField>
          <VeeErrorMessage name="phone" class="block text-[11px] text-error pt-0.5" />
        </div>

        <div class="sm:col-span-2 pt-2 flex justify-end">
          <button
            type="submit"
            :disabled="isSavingProfile"
            class="theme-btn-primary px-7 py-3 text-xs"
          >
            <span>{{ isSavingProfile ? 'Guardando...' : 'Guardar Cambios' }}</span>
            <span class="material-symbols-outlined text-base">save</span>
          </button>
        </div>
      </VeeForm>
    </section>

    <!-- Tarjeta 2: Seguridad y Contraseña -->
    <section class="theme-card p-6 sm:p-8 space-y-6">
      <div class="border-b border-outline-variant/20 pb-4 space-y-1">
        <span class="font-label-caps text-[10px] uppercase tracking-[0.18em] text-primary block">
          Seguridad
        </span>
        <h2 class="font-headline-md text-2xl text-on-surface font-normal">
          Cambiar Contraseña
        </h2>
        <p class="text-xs text-silver-muted">
          Elige una contraseña segura de al menos 8 caracteres combinando letras y números.
        </p>
      </div>

      <div
        v-if="passwordSuccess"
        class="rounded-lg p-3.5 bg-primary/15 border border-primary/40 text-primary text-xs flex items-center gap-2.5"
      >
        <span class="material-symbols-outlined text-base shrink-0">verified_user</span>
        <span class="flex-1">{{ passwordSuccess }}</span>
      </div>

      <div
        v-if="passwordError"
        class="rounded-lg p-3.5 bg-error-container/30 border border-error/40 text-error text-xs flex items-center gap-2.5"
      >
        <span class="material-symbols-outlined text-base shrink-0">error</span>
        <span class="flex-1">{{ passwordError }}</span>
      </div>

      <VeeForm
        :validation-schema="changePasswordSchema"
        class="grid grid-cols-1 sm:grid-cols-2 gap-4"
        @submit="onSavePassword"
      >
        <div class="sm:col-span-2 space-y-1.5">
          <label class="block font-label-caps text-label-caps text-outline uppercase tracking-wider" for="cur-pass">
            Contraseña Actual <span class="text-primary">*</span>
          </label>
          <VeeField v-slot="{ field, errorMessage }" name="current_password">
            <div class="relative">
              <input
                id="cur-pass"
                v-bind="field"
                :type="showCurrent ? 'text' : 'password'"
                autocomplete="current-password"
                placeholder="••••••••••••"
                :disabled="isSavingPassword"
                class="theme-input pr-11"
                :class="errorMessage ? 'border-error focus:border-error focus:ring-error' : ''"
              />
              <button
                type="button"
                tabindex="-1"
                class="absolute inset-y-0 right-0 pr-3.5 flex items-center text-outline hover:text-primary"
                @click="showCurrent = !showCurrent"
              >
                <span class="material-symbols-outlined text-lg">
                  {{ showCurrent ? 'visibility_off' : 'visibility' }}
                </span>
              </button>
            </div>
          </VeeField>
          <VeeErrorMessage name="current_password" class="block text-[11px] text-error pt-0.5" />
        </div>

        <div class="space-y-1.5">
          <label class="block font-label-caps text-label-caps text-outline uppercase tracking-wider" for="new-pass">
            Nueva Contraseña <span class="text-primary">*</span>
          </label>
          <VeeField v-slot="{ field, errorMessage }" name="password">
            <div class="relative">
              <input
                id="new-pass"
                v-bind="field"
                :type="showNew ? 'text' : 'password'"
                autocomplete="new-password"
                placeholder="Mínimo 8 caracteres"
                :disabled="isSavingPassword"
                class="theme-input pr-11"
                :class="errorMessage ? 'border-error focus:border-error focus:ring-error' : ''"
              />
              <button
                type="button"
                tabindex="-1"
                class="absolute inset-y-0 right-0 pr-3.5 flex items-center text-outline hover:text-primary"
                @click="showNew = !showNew"
              >
                <span class="material-symbols-outlined text-lg">
                  {{ showNew ? 'visibility_off' : 'visibility' }}
                </span>
              </button>
            </div>
          </VeeField>
          <VeeErrorMessage name="password" class="block text-[11px] text-error pt-0.5" />
        </div>

        <div class="space-y-1.5">
          <label class="block font-label-caps text-label-caps text-outline uppercase tracking-wider" for="conf-pass">
            Confirmar Contraseña <span class="text-primary">*</span>
          </label>
          <VeeField v-slot="{ field, errorMessage }" name="password_confirmation">
            <div class="relative">
              <input
                id="conf-pass"
                v-bind="field"
                :type="showConfirm ? 'text' : 'password'"
                autocomplete="new-password"
                placeholder="Repite la nueva contraseña"
                :disabled="isSavingPassword"
                class="theme-input pr-11"
                :class="errorMessage ? 'border-error focus:border-error focus:ring-error' : ''"
              />
              <button
                type="button"
                tabindex="-1"
                class="absolute inset-y-0 right-0 pr-3.5 flex items-center text-outline hover:text-primary"
                @click="showConfirm = !showConfirm"
              >
                <span class="material-symbols-outlined text-lg">
                  {{ showConfirm ? 'visibility_off' : 'visibility' }}
                </span>
              </button>
            </div>
          </VeeField>
          <VeeErrorMessage name="password_confirmation" class="block text-[11px] text-error pt-0.5" />
        </div>

        <div class="sm:col-span-2 pt-2 flex justify-end">
          <button
            type="submit"
            :disabled="isSavingPassword"
            class="theme-btn-secondary px-7 py-3 text-xs hover:border-primary/60 hover:text-primary"
          >
            <span>{{ isSavingPassword ? 'Actualizando...' : 'Actualizar Contraseña' }}</span>
            <span class="material-symbols-outlined text-base">lock_reset</span>
          </button>
        </div>
      </VeeForm>
    </section>
  </div>
</template>

<script setup lang="ts">
import {
  ErrorMessage as VeeErrorMessage,
  Field as VeeField,
  Form as VeeForm,
} from 'vee-validate'
import UserAvatar from '~/components/ui/UserAvatar.vue'
import { useFileUpload } from '~/composables/useFileUpload'
import { changePasswordSchema, profileSchema } from '~/schemas/account'
import { useAuthStore } from '~/stores/auth'
import type { User } from '~/types/auth'
import { applyLaravelErrors, blockNonDigitKeys, sanitizeDigits } from '~/utils/formErrors'

const api = useApi()
const authStore = useAuthStore()

const { isUploading: isUploadingAvatar, upload: uploadAvatarFile } = useFileUpload()
const avatarError = ref<string | null>(null)

const isSavingProfile = ref(false)
const profileSuccess = ref<string | null>(null)
const profileError = ref<string | null>(null)

const isSavingPassword = ref(false)
const passwordSuccess = ref<string | null>(null)
const passwordError = ref<string | null>(null)
const showCurrent = ref(false)
const showNew = ref(false)
const showConfirm = ref(false)

const profileInitialValues = computed(() => ({
  name: authStore.user?.name ?? '',
  email: authStore.user?.email ?? '',
  phone: (authStore.user?.phone ?? '').replace(/\D+/g, '').slice(0, 10),
}))

async function onSaveProfile(values: any, { setErrors }: any) {
  profileSuccess.value = null
  profileError.value = null
  isSavingProfile.value = true

  try {
    const res = await api.patch<{ message: string; user: User }>('/account/profile', {
      name: values.name,
      email: values.email,
      phone: values.phone || null,
    })

    authStore.user = res.user
    profileSuccess.value = res.message || 'Perfil actualizado correctamente.'
  } catch (err: any) {
    profileError.value = applyLaravelErrors(err, setErrors)
  } finally {
    isSavingProfile.value = false
  }
}

async function onSavePassword(values: any, { setErrors, resetForm }: any) {
  passwordSuccess.value = null
  passwordError.value = null
  isSavingPassword.value = true

  try {
    const res = await api.patch<{ message: string }>('/account/password', {
      current_password: values.current_password,
      password: values.password,
      password_confirmation: values.password_confirmation,
    })

    passwordSuccess.value = res.message || 'Contraseña actualizada correctamente.'
    resetForm()
  } catch (err: any) {
    passwordError.value = applyLaravelErrors(err, setErrors)
  } finally {
    isSavingPassword.value = false
  }
}

async function onAvatarSelected(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return

  avatarError.value = null

  try {
    const res = await uploadAvatarFile<{ message: string; user: User }>(
      '/account/profile/avatar',
      file,
      'photo'
    )
    authStore.user = res.user
  } catch (err: any) {
    avatarError.value = err?.data?.errors?.photo?.[0] || err?.data?.message || 'No se pudo subir la foto.'
  } finally {
    input.value = ''
  }
}

async function onDeleteAvatar() {
  avatarError.value = null

  try {
    const res = await api.delete<{ message: string; user: User }>('/account/profile/avatar')
    authStore.user = res.user
  } catch (err: any) {
    avatarError.value = err?.data?.message || 'No se pudo eliminar la foto.'
  }
}
</script>
