<template>
  <div class="project-card card" role="button" @click="$emit('select', project.id)">
    <div class="header">
      <div class="title">{{ project.name }}</div>
      <div class="status" :class="project.status">{{ project.status }}</div>
    </div>
    <div class="desc" v-if="project.description">{{ project.description }}</div>
    <div class="meta">
      <small>Created: {{ project.created_at }}</small>
      <small v-if="project.finished_at">Finished: {{ project.finished_at }}</small>
    </div>
    <div class="corner-actions">
      <button class="edit-btn" aria-label="Edit project" @click.stop="$emit('edit', project.id)">✏️</button>
      <button class="delete-btn" aria-label="Delete project" @click.stop="$emit('delete', project.id)">🗑️</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Project } from '@/domain/types'
const props = defineProps<{ project: Project }>()
</script>

<style scoped>
.project-card{display:flex;flex-direction:column;gap:8px;padding:12px}
.project-card .header{display:flex;justify-content:space-between;align-items:center;position:relative;padding-right:56px}
.project-card .title{font-weight:600}
.project-card .status{font-size:12px;padding:4px 8px;border-radius:999px;z-index:1}
.project-card .status.ACTIVE{background:rgba(37,99,235,0.12);color:var(--color-primary)}
.project-card .status.ARCHIVED{background:rgba(239,68,68,0.08);color:var(--color-danger)}
.project-card .status.ON_HOLD{background:rgba(250,204,21,0.08);color:#b45309}
.project-card .desc{color:var(--color-muted);font-size:14px}
.project-card .meta{display:flex;gap:12px;color:var(--color-muted)}
.project-card .actions{margin-top:auto;display:flex;gap:8px;justify-content:flex-end}
.corner-actions{position:absolute;right:8px;top:8px;display:flex;gap:8px;z-index:2}
.edit-btn,.delete-btn{border:none;background:transparent;font-size:16px;padding:6px;border-radius:6px;cursor:pointer}
.delete-btn{color:var(--color-danger)}
.project-card{position:relative;display:flex;flex-direction:column;gap:8px;padding:16px}
</style>
