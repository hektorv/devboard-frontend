<template>
  <div class="board container">
    <div class="columns">
      <KanbanColumn title="Backlog" :tasks="backlog" />
      <KanbanColumn title="In Progress" :tasks="inProgress" />
      <KanbanColumn title="Done" :tasks="done" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue'
import KanbanColumn from '@/components/KanbanColumn.vue'
import { useTasksStore } from '@/stores/tasks_store'
import { useProjectsStore } from '@/stores/projects_store'

const tasksStore = useTasksStore()
const projectsStore = useProjectsStore()

onMounted(()=>{
  if (projectsStore.currentProjectId) tasksStore.fetchTasks(projectsStore.currentProjectId)
})

const tasks = computed(()=> tasksStore.tasksForProject(projectsStore.currentProjectId ?? 0))

const backlog = computed(()=> (tasks.value||[]).filter(t=>t.status==='BACKLOG'))
const inProgress = computed(()=> (tasks.value||[]).filter(t=>t.status==='IN_PROGRESS'))
const done = computed(()=> (tasks.value||[]).filter(t=>t.status==='DONE'))
</script>

<style scoped>
.columns{display:flex;gap:16px}
.column{flex:1}
</style>