<template>
  <div class="projects-view container">
    <div class="sidebar card">
      <ProjectSelector />
    </div>
    <div class="main">
      <div v-if="project" class="card project-detail">
        <h2>{{ project.name }}</h2>
        <p>{{ project.description }}</p>
        <div class="actions">
          <button @click="createTask">Create Task</button>
          <button @click="editProject">Edit Project</button>
        </div>
      </div>

      <div class="projects-grid">
        <ProjectCard v-for="p in store.projects" :key="p.id" :project="p" @select="store.setCurrentProject" @edit="editProject" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import ProjectSelector from '@/components/ProjectSelector.vue'
import ProjectCard from '@/components/ProjectCard.vue'
import { useProjectsStore } from '@/stores/projects_store'

const store = useProjectsStore()

onMounted(()=> { store.fetchProjects() })

function createTask(){ /* open modal */ }
function editProject(){ /* open modal */ }

const project = store.currentProject
</script>

<style scoped>
.projects-view{display:grid;grid-template-columns:280px 1fr;gap:16px}
.main .actions{margin-top:12px;display:flex;gap:12px}
.projects-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:12px;margin-top:16px}
.project-detail{margin-bottom:12px}

@media (max-width:700px){
  .projects-view{grid-template-columns:1fr;}
  .project-selector{order:1}
  .main{order:2}
  .projects-grid{grid-template-columns:repeat(auto-fill,minmax(160px,1fr));}
}
</style>
