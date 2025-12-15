<template>
  <div class="users-view container">
    <UsersList @open-create="openCreate = true" @deactivate="onDeactivate" />
    <CreateUserModal :open="openCreate" @close="openCreate = false" @created="onCreated" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import UsersList from '@/components/UsersList.vue'
import CreateUserModal from '@/components/CreateUserModal.vue'
import { useUsersStore } from '@/stores/users_store'

const openCreate = ref(false)
const store = useUsersStore()

onMounted(()=> store.fetchUsers())

function onCreated(u: any) { /* could show toast */ }
async function onDeactivate(userId: number) { await store.deactivateUser(userId) }
</script>

<style scoped>
.users-view{padding:16px}
</style>
