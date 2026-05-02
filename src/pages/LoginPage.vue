<template>
  <q-layout>
    <q-page-container>
      <q-page class="flex flex-center bg-grey-2">
        <q-card style="width: 400px; max-width: 90vw;">
          <q-card-section class="bg-primary text-white">
            <div class="text-h6">
              {{ 
                forcePasswordChange ? 'Change Required Password' :
                authStore.mfaRequired ? 'Two-Factor Authentication' : 
                'Admin Login' 
              }}
            </div>
          </q-card-section>

          <q-card-section>
            <!-- Step 1: Login Form -->
            <q-form v-if="!authStore.mfaRequired && !forcePasswordChange" @submit="onLogin" class="q-gutter-md">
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

            <!-- Step 2: Forced Password Change Form -->
            <q-form v-else-if="forcePasswordChange" @submit="onChangeForcedPassword" class="q-gutter-md">
              <p class="text-warning text-center text-weight-bold">An administrator has requested that you change your password.</p>
              <q-input
                v-model="forcedPwdForm.old_password"
                type="password"
                label="Current Password"
                readonly
              />
              <q-input
                v-model="forcedPwdForm.new_password"
                type="password"
                label="New Password"
                lazy-rules
                :rules="[ val => val && val.length >= 8 || 'Minimum 8 characters']"
              />
              <q-input
                v-model="forcedPwdForm.confirm_password"
                type="password"
                label="Confirm New Password"
                lazy-rules
                :rules="[ val => val === forcedPwdForm.new_password || 'Passwords do not match']"
              />
              <div class="row q-gutter-sm">
                <q-btn label="Update & Login" type="submit" color="primary" class="col" :loading="authStore.loading" />
                <q-btn label="Cancel" flat color="grey" class="col" @click="forcePasswordChange = false" />
              </div>
            </q-form>

            <!-- Step 3: MFA Form -->
            <q-form v-else-if="authStore.mfaRequired" @submit="onVerifyMfa" class="q-gutter-md text-center">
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
import { api } from '../boot/axios'
import { ENDPOINTS } from '../api/endpoints'

const $q = useQuasar()
const router = useRouter()
const authStore = useAuthStore()

const loginForm = reactive({
  loginname: '',
  password: ''
})

const forcePasswordChange = ref(false)
const forcedPwdForm = reactive({
  user_id: '',
  old_password: '',
  new_password: '',
  confirm_password: ''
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
    } else if (result.status === 'password_change_required') {
      forcedPwdForm.user_id = result.user_id
      forcedPwdForm.old_password = loginForm.password
      forcePasswordChange.value = true
      $q.notify({
        color: 'warning',
        message: 'Password change required before login.',
        icon: 'lock_reset'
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

async function onChangeForcedPassword() {
  authStore.loading = true
  try {
    await api.post(ENDPOINTS.AUTH.PASSWORD_CHANGE_FORCED, {
      user_id: forcedPwdForm.user_id,
      old_password: forcedPwdForm.old_password,
      new_password: forcedPwdForm.new_password
    })
    
    $q.notify({
      color: 'positive',
      message: 'Password updated. Please login now.',
      icon: 'check'
    })
    
    forcePasswordChange.value = false
    loginForm.password = '' // Clear password to force re-entry or just try auto-login
    // For simplicity, let's just make them login again with the new password
  } catch (error) {
    $q.notify({
      color: 'negative',
      message: 'Failed to update password: ' + (error.response?.data?.message || 'Error'),
      icon: 'error'
    })
  } finally {
    authStore.loading = false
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
