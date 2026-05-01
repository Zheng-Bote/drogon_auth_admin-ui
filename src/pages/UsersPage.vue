<template>
  <q-page padding>
    <div class="row q-col-gutter-md">
      <div class="col-12">
        <q-table
          title="Users"
          :rows="users"
          :columns="columns"
          row-key="id"
          :loading="loading"
        >
          <template v-slot:top-right>
            <q-btn color="primary" icon="add" label="Add User" @click="showAddDialog = true" />
          </template>

          <template v-slot:body-cell-roles="props">
            <q-td :props="props">
              <q-chip v-for="role in props.value" :key="role" size="sm" color="blue-2">{{ role }}</q-chip>
            </q-td>
          </template>

          <template v-slot:body-cell-actions="props">
            <q-td :props="props">
              <q-btn flat round dense icon="edit" color="primary" @click="editUser(props.row)" />
              <q-btn flat round dense icon="delete" color="negative" @click="deleteUser(props.row)" />
            </q-td>
          </template>
        </q-table>
      </div>
    </div>

    <!-- Add/Edit User Dialog -->
    <q-dialog v-model="showUserDialog">
      <q-card style="min-width: 350px">
        <q-card-section>
          <div class="text-h6">{{ isEdit ? 'Edit User' : 'Add User' }}</div>
        </q-card-section>

        <q-card-section class="q-pt-none">
          <q-input v-model="userForm.loginname" label="Login Name" :disable="isEdit" />
          <q-input v-model="userForm.email" label="Email" />
          <q-input v-model="userForm.password" label="Password" type="password" hint="Leave empty to keep current password" />
          <q-select
            v-model="userForm.roles"
            :options="availableRoles"
            option-label="name"
            option-value="name"
            emit-value
            map-options
            multiple
            label="Roles"
          />
          <q-toggle v-model="userForm.is_active" label="Active" />
        </q-card-section>

        <q-card-actions align="right">
          <q-btn flat label="Cancel" color="primary" v-close-popup />
          <q-btn flat label="Save" color="primary" @click="saveUser" />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup>
import { ref, onMounted, reactive } from 'vue'
import { useQuasar } from 'quasar'
import { api } from '../boot/axios'

const $q = useQuasar()
const users = ref([])
const loading = ref(false)
const showUserDialog = ref(false)
const isEdit = ref(false)
const availableRoles = ref([])

const userForm = reactive({
  id: null,
  loginname: '',
  email: '',
  password: '',
  roles: [],
  is_active: true
})

const columns = [
  { name: 'loginname', label: 'Login Name', field: 'loginname', align: 'left', sortable: true },
  { name: 'email', label: 'Email', field: 'email', align: 'left', sortable: true },
  { name: 'roles', label: 'Roles', field: 'roles', align: 'left' },
  { name: 'is_active', label: 'Active', field: 'is_active', align: 'center' },
  { name: 'actions', label: 'Actions', field: 'actions', align: 'right' }
]

async function fetchUsers() {
  loading.value = true
  try {
    const response = await api.get('/api/admin/v1/users')
    users.value = response.data
  } catch (error) {
    console.error('Failed to fetch users', error)
  } finally {
    loading.value = false
  }
}

async function fetchRoles() {
  try {
    const response = await api.get('/api/admin/v1/roles')
    availableRoles.value = response.data
  } catch (error) {
    console.error('Failed to fetch roles', error)
  }
}

function showAddDialog() {
  isEdit.value = false
  userForm.id = null
  userForm.loginname = ''
  userForm.email = ''
  userForm.password = ''
  userForm.roles = []
  userForm.is_active = true
  showUserDialog.value = true
}

function editUser(user) {
  isEdit.value = true
  userForm.id = user.id
  userForm.loginname = user.loginname
  userForm.email = user.email
  userForm.password = ''
  userForm.roles = user.roles || []
  userForm.is_active = user.is_active
  showUserDialog.value = true
}

async function saveUser() {
  try {
    if (isEdit.value) {
      await api.put(`/api/admin/v1/users/${userForm.id}`, userForm)
    } else {
      await api.post('/api/admin/v1/users', userForm)
    }
    showUserDialog.value = false
    fetchUsers()
    $q.notify({ color: 'positive', message: 'User saved successfully' })
  } catch (error) {
    $q.notify({ color: 'negative', message: 'Failed to save user' })
  }
}

async function deleteUser(user) {
  $q.dialog({
    title: 'Confirm',
    message: `Really delete user ${user.loginname}?`,
    cancel: true,
    persistent: true
  }).onOk(async () => {
    try {
      await api.delete(`/api/admin/v1/users/${user.id}`)
      fetchUsers()
      $q.notify({ color: 'positive', message: 'User deleted (deactivated)' })
    } catch (error) {
      $q.notify({ color: 'negative', message: 'Failed to delete user' })
    }
  })
}

onMounted(() => {
  fetchUsers()
  fetchRoles()
})
</script>
