<template>
  <div class="users-view container">
    <UsersList @open-create="openCreate = true" @deactivate="onDeactivate" @edit="onEdit" />
    <CreateUserModal :open="openCreate" @close="openCreate = false" @created="onCreated" />
    <EditUserModal :open="openEdit" :user="editingUser" @close="openEdit = false" @saved="onSaved" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import UsersList from '@/components/UsersList.vue'
import CreateUserModal from '@/components/CreateUserModal.vue'
import EditUserModal from '@/components/EditUserModal.vue'
import { useUsersStore } from '@/stores/users_store'

const openCreate = ref(false)
const openEdit = ref(false)
const editingUser = ref<any | null>(null)
const store = useUsersStore()

onMounted(()=> store.fetchUsers())

function onCreated(u: any) { /* could show toast */ }
async function onDeactivate(userId: number) { await store.deactivateUser(userId) }

function onEdit(id: number){
  const u = store.users.find(x=>x.id===id) ?? null
  editingUser.value = u
  openEdit.value = true
}

function onSaved(u: any){
  // store updated by store action; ensure UI reflects changes
  const idx = store.users.findIndex(x=>x.id===u.id)
  if (idx !== -1) store.users[idx] = u
  openEdit.value = false
}
</script>
<style scoped>
.users-view{padding:16px}
</style>
