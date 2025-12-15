<template>
  <div class="tasks-view container">
    <h2>Tasks — CRUD</h2>
    <p>Placeholder view for tasks across projects. Create, edit and change status here.</p>
    <div class="actions">
      <button @click="createTask">Create Task</button>
    </div>
  </div>
</template>

<script setup lang="ts">
function createTask(){ /* open modal */ }
</script>

<style scoped>
.tasks-view{padding:16px}
.actions{margin-top:12px}
</style>
