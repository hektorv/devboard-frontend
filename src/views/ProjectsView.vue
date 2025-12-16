<template>
  <div class="projects-view container">
    <div class="sidebar card">
      <ProjectSelector />
    </div>
    <div class="main">
      <header class="page-header">
        <h1>Projects</h1>
        <div class="header-actions">
          <button class="primary" @click="openNew = true">New Project</button>
        </div>
        <CreateProjectModal :open="openNew" @close="openNew = false" @created="onCreated" />
      </header>

      <div v-if="project" class="card project-detail">
        <h2 class="large">{{ project.name }}</h2>
        <p class="muted">{{ project.description }}</p>
        <div class="actions">
          <button @click="editProject">Edit Project</button>
        </div>
        <EditProjectModal :open="openEdit" :project="editingProject" @close="openEdit = false" @saved="onSaved" />
      </div>

      <div class="projects-grid">
        <ProjectCard v-for="p in store.projects" :key="p.id" :project="p" @select="store.setCurrentProject" @edit="editProject" @delete="onDeleteProject" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref, computed } from 'vue'
import ProjectSelector from '@/components/ProjectSelector.vue'
import ProjectCard from '@/components/ProjectCard.vue'
import { useProjectsStore } from '@/stores/projects_store'
import CreateProjectModal from '@/components/CreateProjectModal.vue'
import EditProjectModal from '@/components/EditProjectModal.vue'

const store = useProjectsStore()


onMounted(()=> { store.fetchProjects() })

function createTask(){ /* open modal */ }
const openEdit = ref(false)
const editingProject = ref<any | null>(null)

function editProject(id?: number){
  // Open the edit modal for the provided project id or current project
  // Use the store.currentProjectId in case `project` is a computed ref
  const pid = id ?? store.currentProjectId
  if (!pid) return
  editingProject.value = store.projects.find(p=>p.id===pid) ?? null
  openEdit.value = true
}

function onSaved(updated: any){
  // updateProject already updated the store; close modal
  openEdit.value = false
}

async function onDeleteProject(id: number){
  const confirmed = window.confirm('Delete project? This action cannot be undone.')
  if (!confirmed) return
  try {
    await store.deleteProject(id)
    if (store.currentProjectId === id) store.setCurrentProject(null as any)
  } catch (e) {
    // TODO: show toast/error UI
    console.error('delete failed', e)
  }
}
const project = computed(() => store.currentProject)

const openNew = ref(false)

function onCreated(p: any){
  // set newly created project as current
  store.setCurrentProject(p.id)
}
</script>

<style scoped>
.projects-view{display:grid;grid-template-columns:280px 1fr;gap:16px}
.main .actions{margin-top:12px;display:flex;gap:12px}
.projects-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:16px;margin-top:18px}
.project-detail{margin-bottom:18px;padding:18px}
.page-header{display:flex;justify-content:space-between;align-items:center;margin-bottom:12px}
.page-header h1{margin:0;font-size:20px}
.header-actions .primary{background:var(--color-primary);color:white;padding:8px 12px;border-radius:8px;border:none}
.large{font-size:22px;margin:0}
.muted{color:var(--color-muted)}

@media (max-width:700px){
  .projects-view{grid-template-columns:1fr;}
  .project-selector{order:1}
  .main{order:2}
  .projects-grid{grid-template-columns:repeat(auto-fill,minmax(160px,1fr));}
}
</style>
