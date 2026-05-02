<template>
  <q-page padding>
    <div class="row justify-center">
      <div class="col-12 col-md-8">
        <q-card>
          <q-tabs
            v-model="tab"
            dense
            class="text-grey"
            active-color="primary"
            indicator-color="primary"
            align="justify"
            narrow-indicator
          >
            <q-tab name="personal" label="Personal Data" />
            <q-tab name="security" label="Security (2FA/Pwd)" />
            <q-tab name="communications" label="Notifications" />
          </q-tabs>

          <q-separator />

          <q-tab-panels v-model="tab" animated>
            <q-tab-panel name="personal">
              <div class="text-h6">Personal Data</div>
              <q-form @submit="saveProfile" class="q-gutter-md q-mt-md">
                <q-input v-model="profile.first_name" label="First Name" />
                <q-input v-model="profile.last_name" label="Last Name" />
                <q-select
                  v-model="profile.preferred_language"
                  :options="['en', 'de', 'fr', 'es']"
                  label="Preferred Language"
                />
                <q-input v-model="profile.timezone" label="Timezone" hint="e.g. Europe/Berlin" />
                <q-btn label="Save All Profile Data" type="submit" color="primary" />
              </q-form>
            </q-tab-panel>

            <q-tab-panel name="security">
              <!-- Security Summary Section -->
              <div class="bg-grey-2 q-pa-md q-mb-lg rounded-borders row items-center justify-around">
                <div class="text-center">
                  <div class="text-caption text-grey-7">2FA Status</div>
                  <q-chip 
                    :color="profile.two_factor_enabled ? 'positive' : 'negative'" 
                    text-color="white" 
                    :icon="profile.two_factor_enabled ? 'verified_user' : 'warning'"
                  >
                    {{ profile.two_factor_enabled ? 'Active' : 'Inactive' }}
                  </q-chip>
                </div>
                <q-separator vertical inset />
                <div class="text-center">
                  <div class="text-caption text-grey-7">Last Password Change</div>
                  <div class="text-subtitle2">{{ formatDate(profile.last_password_change) || 'Never' }}</div>
                </div>
              </div>

              <div class="text-h6">Change Password</div>
              <q-form @submit="changePassword" class="q-gutter-md q-mt-md">
                <q-input v-model="passwordForm.old_password" type="password" label="Current Password" />
                <q-input v-model="passwordForm.new_password" type="password" label="New Password" />
                <q-btn label="Update Password" type="submit" color="primary" />
              </q-form>

              <q-separator class="q-my-lg" />

              <div class="text-h6">Two-Factor Authentication (TOTP)</div>
              
              <div v-if="profile.two_factor_enabled && !totpSetupData" class="q-mt-md">
                <q-banner class="bg-green-1 text-green-9 rounded-borders">
                  <template v-slot:avatar>
                    <q-icon name="check_circle" color="positive" />
                  </template>
                  Two-factor authentication is currently active on your account.
                </q-banner>
                <q-btn label="Reset 2FA" color="warning" class="q-mt-md" @click="setupTotp" outline />
              </div>

              <div v-if="!profile.two_factor_enabled && !totpSetupData" class="q-mt-md">
                <q-banner class="bg-red-1 text-red-9 rounded-borders q-mb-md">
                  <template v-slot:avatar>
                    <q-icon name="warning" color="negative" />
                  </template>
                  Your account is less secure without 2FA. We recommend activating it now.
                </q-banner>
                <q-btn label="Enable 2FA" color="secondary" @click="setupTotp" />
              </div>

              <div v-if="totpSetupData" class="q-mt-md text-center">
                <p>Scan this QR code with your authenticator app (e.g., Google Authenticator, Authy):</p>
                
                <div class="bg-white q-pa-md inline-block shadow-2 rounded-borders q-mb-md" style="display: inline-block">
                  <qrcode-vue :value="totpSetupData.otpauth_uri" :size="200" level="H" />
                </div>

                <div class="text-subtitle1 text-bold">Secret: <span class="text-primary">{{ totpSetupData.secret }}</span></div>
                <p class="text-caption">If you cannot scan the code, enter the secret manually.</p>
                
                <div class="row justify-center q-mt-md">
                   <q-input v-model="totpCode" label="6-digit verification code" mask="######" outlined dense style="width: 250px" />
                </div>
                <div class="row justify-center q-gutter-sm q-mt-md">
                  <q-btn label="Verify & Activate 2FA" color="primary" @click="verifyTotp" />
                  <q-btn label="Cancel" flat color="grey" @click="totpSetupData = null" />
                </div>
              </div>
            </q-tab-panel>

            <q-tab-panel name="communications">
              <div class="text-h6 q-mb-md">Communication Channels</div>
              
              <!-- Form to add new channel -->
              <div class="bg-blue-1 q-pa-md q-mb-lg rounded-borders">
                <div class="text-subtitle2 q-mb-sm">Add New Channel</div>
                <q-form @submit.prevent="addComm" class="row q-gutter-sm items-end">
                  <q-select v-model="newComm.channel" :options="['email', 'pushover', 'telegram', 'whatsapp']" label="Channel" class="col" dense outlined />
                  <q-input v-model="newComm.address" label="Address / User ID" class="col" dense outlined />
                  <q-btn icon="add" color="secondary" type="submit" label="Add to list" />
                </q-form>
              </div>

              <!-- List of added channels -->
              <div class="text-subtitle2 q-mb-sm">Existing Channels</div>
              <q-list bordered separator>
                <q-item v-for="(comm, index) in profile.communications" :key="index">
                  <q-item-section>
                    <q-item-label class="text-weight-bold">{{ comm.channel.toUpperCase() }}</q-item-label>
                    <q-item-label caption>{{ comm.address }}</q-item-label>
                  </q-item-section>
                  <q-item-section side>
                    <div class="row items-center q-gutter-xs">
                      <q-chip :color="comm.verified ? 'positive' : 'warning'" text-color="white" size="sm">
                        {{ comm.verified ? 'Verified' : 'Unverified' }}
                      </q-chip>
                      <q-btn flat round dense icon="delete" color="negative" @click="removeComm(index)" />
                    </div>
                  </q-item-section>
                </q-item>
                <q-item v-if="profile.communications.length === 0">
                  <q-item-section class="text-italic text-grey text-center">No channels added yet.</q-item-section>
                </q-item>
              </q-list>
              
              <q-separator class="q-my-lg" />
              <q-btn label="Save All Profile Data" color="primary" class="full-width" size="lg" @click="saveProfile" />
            </q-tab-panel>
          </q-tab-panels>
        </q-card>
      </div>
    </div>
  </q-page>
</template>

<script setup>
import { ref, onMounted, reactive } from 'vue'
import { useQuasar, date } from 'quasar'
import { api } from '../boot/axios'
import { ENDPOINTS } from '../api/endpoints'
import QrcodeVue from 'qrcode.vue'

const $q = useQuasar()
const tab = ref('personal')

const profile = reactive({
  first_name: '',
  last_name: '',
  preferred_language: 'en',
  timezone: '',
  communications: [],
  two_factor_enabled: false,
  last_password_change: ''
})

const passwordForm = reactive({
  old_password: '',
  new_password: ''
})

const totpSetupData = ref(null)
const totpCode = ref('')

const newComm = reactive({
  channel: 'email',
  address: ''
})

async function fetchProfile() {
  try {
    const response = await api.get(ENDPOINTS.AUTH.PROFILE)
    Object.assign(profile, response.data)
  } catch (error) {
    console.error('Failed to fetch profile', error)
  }
}

async function saveProfile() {
  // Auto-add pending channel if user forgot to click "Add"
  if (newComm.address) {
    addComm()
  }

  try {
    await api.put(ENDPOINTS.AUTH.PROFILE, profile)
    $q.notify({ color: 'positive', message: 'Profile updated successfully' })
  } catch (error) {
    $q.notify({ color: 'negative', message: 'Failed to update profile' })
  }
}

async function changePassword() {
  try {
    await api.post(ENDPOINTS.AUTH.PASSWORD_CHANGE, passwordForm)
    $q.notify({ color: 'positive', message: 'Password changed successfully' })
    passwordForm.old_password = ''
    passwordForm.new_password = ''
    fetchProfile() // Refresh last password change time
  } catch (error) {
    $q.notify({ color: 'negative', message: 'Failed to change password' })
  }
}

async function setupTotp() {
  try {
    const response = await api.post(ENDPOINTS.AUTH.TOTP_SETUP)
    totpSetupData.value = response.data
  } catch (error) {
    $q.notify({ color: 'negative', message: 'Failed to initialize TOTP setup' })
  }
}

async function verifyTotp() {
  try {
    await api.post(ENDPOINTS.AUTH.TOTP_VERIFY, { code: totpCode.value })
    $q.notify({ color: 'positive', message: '2FA activated successfully' })
    totpSetupData.value = null
    totpCode.value = ''
    fetchProfile() // Refresh 2FA status
  } catch (error) {
    $q.notify({ color: 'negative', message: 'Invalid code' })
  }
}

function formatDate(val) {
  if (!val) return '';
  return date.formatDate(val, 'YYYY-MM-DD HH:mm:ss');
}

function addComm() {
  if (newComm.address) {
    profile.communications.push({ ...newComm, verified: false, is_active: true })
    newComm.address = ''
  }
}

function removeComm(index) {
  profile.communications.splice(index, 1)
}

onMounted(fetchProfile)
</script>
