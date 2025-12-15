<template>
  <div class="users-view container">
    <h2>Users — CRUD</h2>
    <p>Placeholder view for user management. Add, edit and deactivate users here.</p>
    <div class="actions">
      <button @click="createUser">Create User</button>
    </div>
  </div>
</template>

<script setup lang="ts">
function createUser(){ /* open modal */ }
</script>

<style scoped>
.users-view{padding:16px}
.actions{margin-top:12px}
</style>
