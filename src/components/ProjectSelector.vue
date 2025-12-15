<template>
  <div class="project-selector">
    <label for="project-search" class="sr-only">Projects</label>
    <input id="project-search" placeholder="Search projects" v-model="query" @input="onSearch" />

    <ul>
      <li v-for="p in filtered" :key="p.id" :class="{ active: p.id === currentId }">
        <button @click="select(p.id)">{{ p.name }}</button>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useProjectsStore } from '@/stores/projects_store'

const store = useProjectsStore()
const query = ref('')

const filtered = computed(() => {
  return store.projects.filter(p => p.name.toLowerCase().includes(query.value.toLowerCase()))
})

const currentId = computed(() => store.currentProjectId)

function select(id: number) {
  store.setCurrentProject(id)
}

function onSearch() {
  // simple local filter; future: debounce and server query
}
</script>

<style scoped>
.project-selector { padding: 8px }
.project-selector ul { list-style: none; padding: 0; margin: 8px 0 }
.project-selector li { margin-bottom: 6px }
.project-selector li.active button { color: var(--color-primary) }
</style>
