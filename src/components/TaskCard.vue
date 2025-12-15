<template>
  <div class="task-card" role="article">
    <h4>{{ task.title }}</h4>
    <div class="meta">
      <span class="priority">{{ task.priority }}</span>
      <span class="assignee" v-if="task.assignee_user_id">@{{ task.assignee_user_id }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Task } from '@/domain/types'
import { defineProps } from 'vue'

const props = defineProps<{ task: Task }>()
</script>

<style scoped>
.task-card{background:var(--color-surface);padding:12px;border-radius:8px;box-shadow:var(--shadow-1)}
.task-card h4{margin:0;font-size:14px}
.meta{margin-top:8px;font-size:12px;color:var(--color-muted)}
</style>
