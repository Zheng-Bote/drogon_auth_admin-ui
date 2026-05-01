<template>
  <q-layout>
    <q-page-container>
      <q-page class="flex flex-center bg-grey-2">
        <q-card style="width: 400px; max-width: 90vw;">
          <q-card-section class="bg-primary text-white">
            <div class="text-h6">{{ authStore.mfaRequired ? 'Two-Factor Authentication' : 'Admin Login' }}</div>
          </q-card-section>

          <q-card-section>
            <!-- Step 1: Login Form -->
            <q-form v-if="!authStore.mfaRequired" @submit="onLogin" class="q-gutter-md">
              <q-input
                v-model="loginForm.loginname"
                label="Login name or Email"
                lazy-rules
                :rules="[ val => val && val.length > 0 || 'Please type something']"
              />

              <q-input
                v-model="loginForm.password"
                type="password"
                label="Password"
                lazy-rules
                :rules="[ val => val && val.length > 0 || 'Please type password']"
              />

              <div>
                <q-btn label="Login" type="submit" color="primary" class="full-width" :loading="authStore.loading" />
              </div>
            </q-form>

            <!-- Step 2: MFA Form -->
            <q-form v-else @submit="onVerifyMfa" class="q-gutter-md text-center">
              <p>Please enter the 6-digit code from your authenticator app.</p>
              <q-input
                v-model="mfaCode"
                label="Verification Code"
                mask="######"
                outlined
                class="q-mb-md"
                lazy-rules
                :rules="[ val => val && val.length === 6 || 'Enter 6 digits']"
                autofocus
              />

              <div class="row q-gutter-sm">
                <q-btn label="Verify" type="submit" color="primary" class="col" :loading="authStore.loading" />
                <q-btn label="Back" flat color="grey" class="col" @click="authStore.mfaRequired = false" />
              </div>
            </q-form>
          </q-card-section>
        </q-card>
      </q-page>
    </q-page-container>
  </q-layout>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import { useAuthStore } from '../stores/auth'

const $q = useQuasar()
const router = useRouter()
const authStore = useAuthStore()

const loginForm = reactive({
  loginname: '',
  password: ''
})

const mfaCode = ref('')

async function onLogin() {
  try {
    const result = await authStore.login(loginForm)
    if (result.status === 'success') {
      $q.notify({
        color: 'positive',
        message: 'Logged in successfully',
        icon: 'check'
      })
      router.push('/')
    } else if (result.status === 'mfa_required') {
       $q.notify({
        color: 'info',
        message: 'MFA required. Please enter your code.',
        icon: 'security'
      })
    }
  } catch (error) {
    $q.notify({
      color: 'negative',
      message: 'Login failed: ' + (error.response?.data?.message || 'Unauthorized'),
      icon: 'error'
    })
  }
}

async function onVerifyMfa() {
  try {
    await authStore.verifyMfa(mfaCode.value)
    $q.notify({
      color: 'positive',
      message: 'MFA verified successfully',
      icon: 'check'
    })
    router.push('/')
  } catch (error) {
    $q.notify({
      color: 'negative',
      message: 'MFA verification failed: ' + (error.response?.data?.message || 'Invalid code'),
      icon: 'error'
    })
    mfaCode.value = ''
  }
}
</script>
