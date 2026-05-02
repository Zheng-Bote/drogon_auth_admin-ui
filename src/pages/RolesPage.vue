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
        >
          <template v-slot:top-right>
            <q-btn
              color="primary"
              icon="add"
              label="Add Role"
              @click="showAddDialog"
            />
          </template>

          <template v-slot:body-cell-actions="props">
            <q-td :props="props">
              <q-btn
                flat
                round
                dense
                icon="edit"
                color="primary"
                @click="editRole(props.row)"
              />
              <q-btn
                flat
                round
                dense
                icon="delete"
                color="negative"
                @click="deleteRole(props.row)"
              />
            </q-td>
          </template>
        </q-table>
      </div>
    </div>

    <!-- Add/Edit Role Dialog -->
    <q-dialog v-model="showRoleDialog">
      <q-card style="min-width: 350px">
        <q-card-section>
          <div class="text-h6">{{ isEdit ? "Edit Role" : "Add Role" }}</div>
        </q-card-section>

        <q-card-section class="q-pt-none">
          <q-input
            v-model="roleForm.name"
            label="Role Name"
            :disable="isEdit"
            lazy-rules
            :rules="[val => val && val.length > 0 || 'Please enter a name']"
          />
          <q-input
            v-model="roleForm.description"
            label="Description"
            type="textarea"
            rows="3"
          />
        </q-card-section>

        <q-card-actions align="right">
          <q-btn flat label="Cancel" color="primary" v-close-popup />
          <q-btn flat label="Save" color="primary" @click="saveRole" />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup>
import { ref, onMounted, reactive } from "vue";
import { useQuasar } from "quasar";
import { api } from "../boot/axios";
import { ENDPOINTS } from "../api/endpoints";

const $q = useQuasar();
const roles = ref([]);
const loading = ref(false);
const showRoleDialog = ref(false);
const isEdit = ref(false);

const roleForm = reactive({
  id: null,
  name: "",
  description: "",
});

const columns = [
  { name: "name", label: "Name", field: "name", align: "left", sortable: true },
  {
    name: "description",
    label: "Description",
    field: "description",
    align: "left",
  },
  { name: "actions", label: "Actions", field: "actions", align: "right" },
];

async function fetchRoles() {
  loading.value = true;
  try {
    const response = await api.get(ENDPOINTS.ADMIN.ROLES);
    roles.value = response.data;
  } catch (error) {
    console.error("Failed to fetch roles", error);
    $q.notify({ color: "negative", message: "Failed to fetch roles" });
  } finally {
    loading.value = false;
  }
}

function showAddDialog() {
  isEdit.value = false;
  roleForm.id = null;
  roleForm.name = "";
  roleForm.description = "";
  showRoleDialog.value = true;
}

function editRole(role) {
  isEdit.value = true;
  roleForm.id = role.id;
  roleForm.name = role.name;
  roleForm.description = role.description;
  showRoleDialog.value = true;
}

async function saveRole() {
  if (!roleForm.name) {
    $q.notify({ color: "warning", message: "Role name is required" });
    return;
  }

  try {
    if (isEdit.value) {
      await api.put(ENDPOINTS.ADMIN.ROLE_BY_ID(roleForm.id), roleForm);
    } else {
      await api.post(ENDPOINTS.ADMIN.ROLES, roleForm);
    }
    showRoleDialog.value = false;
    fetchRoles();
    $q.notify({ color: "positive", message: `Role ${isEdit.value ? 'updated' : 'created'} successfully` });
  } catch (error) {
    console.error("Failed to save role", error);
    $q.notify({ color: "negative", message: "Failed to save role" });
  }
}

async function deleteRole(role) {
  $q.dialog({
    title: "Confirm Deletion",
    message: `Are you sure you want to delete role "${role.name}"? This action might affect users assigned to this role.`,
    cancel: true,
    persistent: true,
  }).onOk(async () => {
    try {
      await api.delete(ENDPOINTS.ADMIN.ROLE_BY_ID(role.id));
      fetchRoles();
      $q.notify({ color: "positive", message: "Role deleted successfully" });
    } catch (error) {
      console.error("Failed to delete role", error);
      $q.notify({ color: "negative", message: "Failed to delete role" });
    }
  });
}

onMounted(() => {
  fetchRoles();
});
</script>
