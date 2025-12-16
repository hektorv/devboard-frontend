<template>
  <div class="users-list">
    <div class="header">
      <h2>Users</h2>
      <button @click="$emit('open-create')">Create user</button>
    </div>

    <ul>
      <li v-for="u in users" :key="u.id" class="user-row">
        <span>{{ u.display_name ?? u.name }} <small v-if="!u.is_active">(inactive)</small></span>
        <div class="actions">
          <button @click="$emit('edit', u.id)">Edit</button>
          <button @click="$emit('deactivate', u.id)" :disabled="!u.is_active">Deactivate</button>
        </div>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useUsersStore } from '@/stores/users_store'
const store = useUsersStore()
const users = computed(() => store.users)
</script>

<style scoped>
.header{display:flex;justify-content:space-between;align-items:center}
.user-row{display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #eee}
.actions button{margin-left:8px}
</style>
