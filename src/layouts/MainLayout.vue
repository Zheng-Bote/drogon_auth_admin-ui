<template>
  <q-layout view="lHh Lpr lFf">
    <q-header elevated>
      <q-toolbar>
        <q-btn
          flat
          dense
          round
          icon="menu"
          aria-label="Menu"
          @click="toggleLeftDrawer"
        />

        <q-toolbar-title>
          Drogon Auth Admin
        </q-toolbar-title>

        <div>
          <q-btn flat round dense icon="person">
            <q-menu>
              <q-list style="min-width: 100px">
                <q-item clickable v-close-popup to="/profile">
                  <q-item-section>Profile</q-item-section>
                </q-item>
                <q-separator />
                <q-item clickable v-close-popup @click="logout">
                  <q-item-section>Logout</q-item-section>
                </q-item>
              </q-list>
            </q-menu>
          </q-btn>
        </div>
      </q-toolbar>
    </q-header>

    <q-drawer
      v-model="leftDrawerOpen"
      show-if-above
      bordered
    >
      <q-list>
        <q-item-label header>
          Navigation
      </q-item-label>

        <q-item clickable to="/" exact>
          <q-item-section avatar>
            <q-icon name="dashboard" />
          </q-item-section>
          <q-item-section>
            <q-item-label>Dashboard</q-item-label>
          </q-item-section>
        </q-item>

        <q-item clickable to="/users">
          <q-item-section avatar>
            <q-icon name="people" />
          </q-item-section>
          <q-item-section>
            <q-item-label>Users</q-item-label>
          </q-item-section>
        </q-item>

        <q-item clickable to="/roles">
          <q-item-section avatar>
            <q-icon name="vignette" />
          </q-item-section>
          <q-item-section>
            <q-item-label>Roles</q-item-label>
          </q-item-section>
        </q-item>

        <q-item clickable to="/system">
          <q-item-section avatar>
            <q-icon name="settings" />
          </q-item-section>
          <q-item-section>
            <q-item-label>System</q-item-label>
          </q-item-section>
        </q-item>
      </q-list>
    </q-drawer>

    <q-page-container>
      <router-view />
    </q-page-container>
  </q-layout>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { api } from '../boot/axios'
import { ENDPOINTS } from '../api/endpoints'

const leftDrawerOpen = ref(false)
const router = useRouter()

function toggleLeftDrawer () {
  leftDrawerOpen.value = !leftDrawerOpen.value
}

async function logout() {
  try {
    await api.post(ENDPOINTS.AUTH.LOGOUT)
    router.push('/login')
  } catch (error) {
    console.error('Logout failed', error)
  }
}
</script>
