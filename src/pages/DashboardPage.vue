<template>
  <q-page padding>
    <div class="row q-col-gutter-md">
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
    </div>
  </q-page>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { api } from '../boot/axios'

const stats = ref({
  users: 0
})

async function fetchStats() {
  try {
    const res = await api.get('/api/admin/v1/users')
    stats.value.users = res.data.length
  } catch (error) {
    console.error('Failed to fetch stats', error)
  }
}

onMounted(fetchStats)
</script>
