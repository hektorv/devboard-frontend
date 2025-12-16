<template>
  <div class="task-card" role="article">
    <div class="corner-actions">
      <button aria-label="Edit task" class="edit" @click.stop="$emit('edit', task.id)">✏️</button>
      <button aria-label="Delete task" class="delete" @click.stop="$emit('delete', task.id)">🗑️</button>
    </div>
    <h4>{{ task.title }}</h4>
    <div class="meta">
      <span class="priority">{{ task.priority }}</span>
      <span class="assignee" v-if="assigneeName">{{ assigneeName }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Task } from '@/domain/types'
import { computed } from 'vue'
import { useUsersStore } from '@/stores/users_store'
import { defineProps } from 'vue'

const props = defineProps<{ task: Task }>()
const users = useUsersStore()

const assigneeName = computed(() => {
  if (!props.task.assignee_user_id) return ''
  const u = users.users.find(x=>x.id === props.task.assignee_user_id)
  return u ? (u.display_name ?? u.email) : `@${props.task.assignee_user_id}`
})
</script>

<style scoped>
.task-card{background:var(--color-surface);padding:12px;border-radius:8px;box-shadow:var(--shadow-1);position:relative}
.task-card h4{margin:0;font-size:14px}
.meta{margin-top:8px;font-size:12px;color:var(--color-muted)}
.corner-actions{position:absolute;right:8px;top:6px;display:flex;gap:8px}
.corner-actions button{background:transparent;border:none;cursor:pointer;font-size:14px}
.corner-actions .delete{color:var(--color-danger)}
</style>
