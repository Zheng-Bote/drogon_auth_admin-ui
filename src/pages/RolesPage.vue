<template>
  <q-page padding>
    <div class="row q-col-gutter-md">
      <div class="col-12">
        <q-table
          title="Roles"
          :rows="roles"
          :columns="columns"
          row-key="id"
          :loading="loading"
        />
      </div>
    </div>
  </q-page>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { api } from '../boot/axios'

const roles = ref([])
const loading = ref(false)

const columns = [
  { name: 'name', label: 'Name', field: 'name', align: 'left', sortable: true },
  { name: 'description', label: 'Description', field: 'description', align: 'left' }
]

async function fetchRoles() {
  loading.value = true
  try {
    const response = await api.get('/api/admin/v1/roles')
    roles.value = response.data
  } catch (error) {
    console.error('Failed to fetch roles', error)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchRoles()
})
</script>
