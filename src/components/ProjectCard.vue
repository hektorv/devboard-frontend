<template>
  <div class="project-card card">
    <div class="header">
      <div class="title">{{ project.name }}</div>
      <div class="status" :class="project.status">{{ project.status }}</div>
    </div>
    <div class="desc" v-if="project.description">{{ project.description }}</div>
    <div class="meta">
      <small>Created: {{ project.created_at }}</small>
      <small v-if="project.finished_at">Finished: {{ project.finished_at }}</small>
    </div>
    <div class="actions">
      <button @click="$emit('select', project.id)">Open</button>
      <button @click="$emit('edit', project.id)">Edit</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Project } from '@/domain/types'
const props = defineProps<{ project: Project }>()
</script>

<style scoped>
.project-card{display:flex;flex-direction:column;gap:8px;padding:12px}
.project-card .header{display:flex;justify-content:space-between;align-items:center}
.project-card .title{font-weight:600}
.project-card .status{font-size:12px;padding:4px 8px;border-radius:999px}
.project-card .status.ACTIVE{background:rgba(37,99,235,0.12);color:var(--color-primary)}
.project-card .status.ARCHIVED{background:rgba(239,68,68,0.08);color:var(--color-danger)}
.project-card .status.ON_HOLD{background:rgba(250,204,21,0.08);color:#b45309}
.project-card .desc{color:var(--color-muted);font-size:14px}
.project-card .meta{display:flex;gap:12px;color:var(--color-muted)}
.project-card .actions{margin-top:auto;display:flex;gap:8px;justify-content:flex-end}
.project-card button{background:transparent;border:1px solid #e6eef9;padding:6px 10px;border-radius:6px}
</style>
