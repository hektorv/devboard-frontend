<template>
  <div class="column">
    <header>
      <h3>{{ title }} <small>({{ tasks.length }})</small></h3>
    </header>
    <div class="column-body">
      <TaskCard v-for="t in tasks" :key="t.id" :task="t" @edit="$emit('edit', t.id)" @delete="$emit('delete', t.id)" />
    </div>
  </div>
</template>

<script setup lang="ts">
import TaskCard from './TaskCard.vue'
import type { Task } from '@/domain/types'
const props = defineProps<{ title: string; tasks: Task[] }>()
</script>

<style scoped>
.column{background:var(--color-surface);padding:12px;border-radius:8px}
.column-body{margin-top:12px;display:flex;flex-direction:column;gap:8px}
</style>
