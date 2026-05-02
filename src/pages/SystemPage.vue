<template>
  <q-page padding>
    <div class="row q-col-gutter-md">
      <!-- Frontend Info Card -->
      <div class="col-12 col-md-6">
        <q-card flat bordered>
          <q-card-section class="bg-indigo-7 text-white row items-center">
            <q-icon name="web" size="sm" class="q-mr-sm" />
            <div class="text-h6">Frontend Information</div>
          </q-card-section>
          
          <q-list dense separator>
            <q-item v-for="(val, key) in frontendInfo" :key="key">
              <q-item-section>
                <q-item-label caption class="text-capitalize">{{ formatKey(key) }}</q-item-label>
                <q-item-label class="text-weight-medium">
                  <template v-if="key === 'homepage'">
                    <a :href="val" target="_blank" class="text-primary">{{ val }}</a>
                  </template>
                  <template v-else>
                    {{ val }}
                  </template>
                </q-item-label>
              </q-item-section>
            </q-item>
          </q-list>
        </q-card>
      </div>

      <!-- Backend Info Card -->
      <div class="col-12 col-md-6">
        <q-card flat bordered>
          <q-card-section class="bg-primary text-white row items-center">
            <q-icon name="terminal" size="sm" class="q-mr-sm" />
            <div class="text-h6">Backend Information</div>
          </q-card-section>
          
          <q-card-section v-if="loading.info" class="text-center">
            <q-spinner color="primary" size="3em" />
          </q-card-section>
          
          <q-list v-else dense separator>
            <q-item v-for="(val, key) in sysInfo" :key="key">
              <q-item-section>
                <q-item-label caption class="text-capitalize">{{ formatKey(key) }}</q-item-label>
                <q-item-label class="text-weight-medium">{{ val }}</q-item-label>
              </q-item-section>
            </q-item>
          </q-list>
        </q-card>
      </div>

      <!-- Health Check Card -->
      <div class="col-12 col-md-6">
        <q-card flat bordered>
          <q-card-section :class="healthStatusClass" class="text-white row items-center">
            <q-icon :name="healthIcon" size="sm" class="q-mr-sm" />
            <div class="text-h6">Health Check</div>
          </q-card-section>

          <q-card-section v-if="loading.health" class="text-center">
            <q-spinner color="primary" size="3em" />
          </q-card-section>

          <q-list v-else dense separator>
             <q-item>
              <q-item-section>
                <q-item-label caption>Overall Status</q-item-label>
                <q-item-label>
                  <q-badge :color="health.status === 'ok' ? 'positive' : 'negative'">
                    {{ health.status?.toUpperCase() }}
                  </q-badge>
                </q-item-label>
              </q-item-section>
            </q-item>
            <q-item>
              <q-item-section>
                <q-item-label caption>Database</q-item-label>
                <q-item-label>{{ health.database }}</q-item-label>
              </q-item-section>
            </q-item>
            <q-item v-if="health.database_version">
              <q-item-section>
                <q-item-label caption>Database Version</q-item-label>
                <q-item-label>{{ health.database_version }}</q-item-label>
              </q-item-section>
            </q-item>
            <q-item>
              <q-item-section>
                <q-item-label caption>Server Instance</q-item-label>
                <q-item-label>{{ health.server }}</q-item-label>
              </q-item-section>
            </q-item>
          </q-list>
          
          <q-card-actions align="right">
            <q-btn flat label="Refresh" color="primary" icon="refresh" @click="fetchHealth" :loading="loading.health" />
          </q-card-actions>
        </q-card>
      </div>

      <!-- Update Check Card -->
      <div class="col-12 col-md-6">
        <q-card flat bordered>
          <q-card-section class="bg-grey-8 text-white row items-center">
            <q-icon name="update" size="sm" class="q-mr-sm" />
            <div class="text-h6">Update Check</div>
          </q-card-section>

          <q-card-section v-if="loading.update" class="text-center">
            <q-spinner color="primary" size="3em" />
          </q-card-section>

          <q-card-section v-else>
            <div v-if="updateInfo.error" class="text-negative">
              Error checking for updates: {{ updateInfo.error }}
            </div>
            <div v-else-if="updateInfo.update_available">
              <q-banner rounded class="bg-warning text-white">
                <template v-slot:avatar>
                  <q-icon name="system_update" />
                </template>
                A new version ({{ updateInfo.latest_version }}) is available!
                <template v-slot:action>
                  <q-btn flat label="View on GitHub" :href="updateInfo.download_url" target="_blank" />
                </template>
              </q-banner>
            </div>
            <div v-else class="text-positive row items-center">
              <q-icon name="check_circle" class="q-mr-sm" />
              Your system is up to date (Version: {{ updateInfo.current_version }}).
            </div>
          </q-card-section>

          <q-card-actions align="right">
            <q-btn flat label="Check Now" color="primary" @click="fetchUpdate" :loading="loading.update" />
          </q-card-actions>
        </q-card>
      </div>

      <!-- Changelog Card -->
      <div class="col-12">
        <q-card flat bordered>
          <q-card-section class="bg-blue-grey-8 text-white row items-center">
            <q-icon name="history" size="sm" class="q-mr-sm" />
            <div class="text-h6">Changelog</div>
          </q-card-section>
          
          <q-card-section class="changelog-container">
            <div class="text-pre-wrap font-mono">{{ changelogContent }}</div>
          </q-card-section>
        </q-card>
      </div>
    </div>
  </q-page>
</template>

<script setup>
import { ref, onMounted, computed, version as vueVersion } from "vue";
import { useQuasar } from "quasar";
import { api } from "../boot/axios";
import { ENDPOINTS } from "../api/endpoints";
import changelogText from "../../CHANGELOG.md?raw";
import pkg from "../../package.json";

const $q = useQuasar();

const loading = ref({
  info: true,
  health: true,
  update: true
});

const sysInfo = ref({});
const health = ref({});
const updateInfo = ref({});
const changelogContent = ref(changelogText);

const frontendInfo = {
  name: pkg.name,
  description: pkg.description,
  author: pkg.author?.name || pkg.author,
  version: pkg.version,
  vue_version: vueVersion,
  quasar_version: $q.version,
  license: pkg.license,
  homepage: pkg.homepage
};

const healthStatusClass = computed(() => {
  return health.value.status === 'ok' ? 'bg-positive' : 'bg-negative';
});

const healthIcon = computed(() => {
  return health.value.status === 'ok' ? 'check_circle' : 'error';
});

async function fetchInfo() {
  loading.value.info = true;
  try {
    const res = await api.get(ENDPOINTS.SYSTEM.INFO);
    sysInfo.value = res.data;
  } catch (error) {
    console.error("Failed to fetch system info", error);
  } finally {
    loading.value.info = false;
  }
}

async function fetchHealth() {
  loading.value.health = true;
  try {
    const res = await api.get(ENDPOINTS.SYSTEM.HEALTH);
    health.value = res.data;
  } catch (error) {
    console.error("Health check failed", error);
    health.value = { status: 'error', database: 'unknown' };
  } finally {
    loading.value.health = false;
  }
}

async function fetchUpdate() {
  loading.value.update = true;
  try {
    const res = await api.get(ENDPOINTS.SYSTEM.UPDATE);
    updateInfo.value = res.data;
  } catch (error) {
    console.error("Update check failed", error);
    updateInfo.value = { error: 'Failed to connect to update server' };
  } finally {
    loading.value.update = false;
  }
}

function formatKey(key) {
  return key.replace(/_/g, ' ');
}

onMounted(() => {
  fetchInfo();
  fetchHealth();
  fetchUpdate();
});
</script>

<style scoped>
.changelog-container {
  max-height: 500px;
  overflow-y: auto;
  background-color: #f5f5f5;
  padding: 16px;
  border-radius: 4px;
}
.text-pre-wrap {
  white-space: pre-wrap;
}
.font-mono {
  font-family: 'Courier New', Courier, monospace;
  font-size: 0.9em;
}
</style>
