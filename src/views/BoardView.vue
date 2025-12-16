<template>
  <div class="board container">
    <div class="columns">
        <KanbanColumn title="Backlog" :tasks="backlog" @edit="onEditTask" />
        <KanbanColumn title="In Progress" :tasks="inProgress" @edit="onEditTask" />
        <KanbanColumn title="Done" :tasks="done" @edit="onEditTask" />
    </div>
      <EditTaskModal :open="openEdit" :projectId="projectsStore.currentProjectId" :task="editingTask" @close="openEdit = false" @saved="onSavedTask" />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue'
import KanbanColumn from '@/components/KanbanColumn.vue'
import { useTasksStore } from '@/stores/tasks_store'
import { useProjectsStore } from '@/stores/projects_store'
import EditTaskModal from '@/components/EditTaskModal.vue'

const tasksStore = useTasksStore()
const projectsStore = useProjectsStore()

onMounted(()=>{
  if (projectsStore.currentProjectId) tasksStore.fetchTasks(projectsStore.currentProjectId)
})

const tasks = computed(()=> tasksStore.tasksForProject(projectsStore.currentProjectId ?? 0))

const backlog = computed(()=> (tasks.value||[]).filter(t=>t.status==='BACKLOG'))
const inProgress = computed(()=> (tasks.value||[]).filter(t=>t.status==='IN_PROGRESS'))
const done = computed(()=> (tasks.value||[]).filter(t=>t.status==='DONE'))

// Edit modal state
import { ref } from 'vue'
const openEdit = ref(false)
const editingTask = ref<any | null>(null)

function onEditTask(taskId: number){
  const t = tasks.value.find(x=>x.id===taskId) ?? null
  editingTask.value = t
  openEdit.value = true
}

function onSavedTask(updated: any){
  openEdit.value = false
  // tasks store already updated by updateTask
}

</script>

<style scoped>
.columns{display:flex;gap:16px}
.column{flex:1}
</style>