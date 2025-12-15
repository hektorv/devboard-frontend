<template>
  <div class="projects-view container">
    <div class="sidebar card">
      <ProjectSelector />
    </div>
    <div class="main card">
      <h2 v-if="project">{{ project.name }}</h2>
      <p v-if="project">{{ project.description }}</p>
      <div class="actions">
        <button @click="createTask">Create Task</button>
        <button @click="editProject">Edit Project</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import ProjectSelector from '@/components/ProjectSelector.vue'
import { useProjectsStore } from '@/stores/projects_store'

const store = useProjectsStore()

onMounted(()=> { store.fetchProjects() })

function createTask(){ /* open modal */ }
function editProject(){ /* open modal */ }

const project = store.currentProject
</script>

<style scoped>
.projects-view{display:grid;grid-template-columns:300px 1fr;gap:16px}
.main .actions{margin-top:12px;display:flex;gap:12px}
</style>
