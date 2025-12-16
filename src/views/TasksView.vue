<template>
  <div class="tasks-view container">
    <h2>Tasks — CRUD</h2>
    <p>Placeholder view for tasks across projects. Create, edit and change status here.</p>
    <div class="actions">
      <button class="primary" :disabled="!currentProjectId" @click="openNewTask">New Task</button>
      <CreateTaskModal :open="openNew" :projectId="currentProjectId" @close="openNew = false" @created="onCreated" />
      <div v-if="!currentProjectId" class="hint">Select a project to create tasks</div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import CreateTaskModal from '@/components/CreateTaskModal.vue'
import { useProjectsStore } from '@/stores/projects_store'
import { useTasksStore } from '@/stores/tasks_store'

const openNew = ref(false)
const projects = useProjectsStore()
const tasks = useTasksStore()
const currentProjectId = computed(() => projects.currentProjectId)

function createTask(){ /* retained for compatibility */ }

function openNewTask(){
  if (!currentProjectId.value) return window.alert('Select a project first')
  openNew.value = true
}

function onCreated(task: any){
  const pid = task.project_id ?? currentProjectId.value
  if (pid) tasks.fetchTasks(pid)
}
</script>

<style scoped>
.tasks-view{padding:16px}
.actions{margin-top:12px}
</style>
