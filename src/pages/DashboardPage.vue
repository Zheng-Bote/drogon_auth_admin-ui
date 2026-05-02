<template>
  <q-page padding>
    <div class="row q-col-gutter-md">
      <!-- Profile Security Card -->
      <div class="col-12 col-md-4">
        <q-card>
          <q-card-section class="bg-indigo text-white">
            <div class="text-h6">Your Profile</div>
            <div class="text-subtitle2">Security Overview</div>
          </q-card-section>

          <q-list dense>
            <q-item>
              <q-item-section avatar>
                <q-icon name="history" color="primary" />
              </q-item-section>
              <q-item-section>
                <q-item-label caption>Last Login</q-item-label>
                <q-item-label>{{
                  formatDate(authStore.user?.last_login) || "N/A"
                }}</q-item-label>
              </q-item-section>
            </q-item>

            <q-separator inset />

            <q-item>
              <q-item-section avatar>
                <q-icon
                  :name="
                    authStore.user?.two_factor_enabled
                      ? 'verified_user'
                      : 'warning'
                  "
                  :color="
                    authStore.user?.two_factor_enabled ? 'positive' : 'negative'
                  "
                />
              </q-item-section>
              <q-item-section>
                <q-item-label caption>2FA Status</q-item-label>
                <q-item-label
                  :class="
                    authStore.user?.two_factor_enabled
                      ? 'text-positive'
                      : 'text-negative text-weight-bold'
                  "
                >
                  {{
                    authStore.user?.two_factor_enabled ? "Enabled" : "Disabled"
                  }}
                </q-item-label>
              </q-item-section>
              <q-item-section side v-if="!authStore.user?.two_factor_enabled">
                <q-btn
                  flat
                  dense
                  color="primary"
                  label="Activate"
                  to="/profile"
                />
              </q-item-section>
            </q-item>
          </q-list>
        </q-card>
      </div>

      <!-- System Status Card -->
      <div class="col-12 col-md-4">
        <q-card class="bg-secondary text-white">
          <q-card-section>
            <div class="text-h6">System Status</div>
            <div class="text-subtitle2">Backend connectivity</div>
          </q-card-section>
          <q-card-section class="flex flex-center">
            <q-icon name="check_circle" size="64px" />
          </q-card-section>
        </q-card>
      </div>

      <!-- Users Card -->
      <div class="col-12 col-md-4">
        <q-card class="bg-primary text-white">
          <q-card-section>
            <div class="text-h6">Users</div>
            <div class="text-subtitle2">Total managed users</div>
          </q-card-section>
          <q-card-section class="flex flex-center">
            <div class="text-h3">{{ stats.users }}</div>
          </q-card-section>
        </q-card>
      </div>

      <!-- Audit Log Summary Card -->
      <div class="col-12 col-md-4">
        <q-card>
          <q-card-section class="bg-brown text-white">
            <div class="text-h6">Audit Log (7 Days)</div>
            <div class="text-subtitle2">Activity Summary</div>
          </q-card-section>

          <q-card-section
            v-if="auditSummary.length === 0"
            class="text-center text-grey-7 q-pa-lg"
          >
            No activity recorded in the last 7 days.
          </q-card-section>

          <q-list v-else dense separator>
            <q-item v-for="item in auditSummary" :key="item.action">
              <q-item-section>
                <q-item-label class="text-capitalize">{{
                  formatAction(item.action)
                }}</q-item-label>
              </q-item-section>
              <q-item-section side>
                <q-chip
                  size="sm"
                  color="blue-1"
                  text-color="blue-9"
                  class="text-weight-bold"
                >
                  {{ item.count }}
                </q-chip>
              </q-item-section>
            </q-item>
          </q-list>
        </q-card>
      </div>
    </div>
  </q-page>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { api } from "../boot/axios";
import { ENDPOINTS } from "../api/endpoints";
import { useAuthStore } from "../stores/auth";
import { date } from "quasar";

const authStore = useAuthStore();
const stats = ref({
  users: 0,
});
const auditSummary = ref([]);

async function fetchStats() {
  try {
    const res = await api.get(ENDPOINTS.ADMIN.USERS);
    stats.value.users = res.data.length;
  } catch (error) {
    console.error("Failed to fetch stats", error);
  }
}

async function fetchAuditSummary() {
  try {
    const res = await api.get(ENDPOINTS.ADMIN.AUDIT_SUMMARY);
    auditSummary.value = res.data;
  } catch (error) {
    console.error("Failed to fetch audit summary", error);
  }
}

function formatDate(val) {
  if (!val) return "";
  return date.formatDate(val, "YYYY-MM-DD HH:mm:ss");
}

function formatAction(action) {
  return action.replace(/_/g, " ");
}

onMounted(() => {
  fetchStats();
  fetchAuditSummary();
  // Ensure user data is up to date
  authStore.fetchUser();
});
</script>
