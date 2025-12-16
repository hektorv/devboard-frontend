<template>
  <teleport to="body">
    <div v-if="open" class="modal-overlay">
      <div class="modal card" role="dialog" aria-modal="true">
        <h2>Create project</h2>
        <label>Display name</label>
        <input v-model="name" placeholder="Project name" />
        <label>Description</label>
        <textarea v-model="description" rows="3" />
        <div class="actions">
          <button @click="close">Cancel</button>
          <button class="primary" @click="save" :disabled="loading">Create</button>
        </div>
      </div>
    </div>
  </teleport>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useProjectsStore } from '@/stores/projects_store'
const props = defineProps<{ open: boolean }>()
const emit = defineEmits(['close', 'created'])

const name = ref('')
const description = ref('')
const loading = ref(false)
const store = useProjectsStore()

function close(){ emit('close') }

async function save(){
  loading.value = true
  try {
    const created = await store.createProject({ name: name.value, description: description.value })
    emit('created', created)
    emit('close')
  } finally { loading.value = false }
}
</script>

<style scoped>
.modal-overlay{position:fixed;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,0.3);z-index:10000}
.modal{width:420px;padding:16px;z-index:10001}
.modal label{display:block;margin-top:8px;font-weight:600}
.modal input,.modal textarea{width:100%;padding:8px;margin-top:6px;border-radius:6px;border:1px solid #e6eef9}
.modal .actions{display:flex;gap:8px;justify-content:flex-end;margin-top:12px}
.primary{background:var(--color-primary);color:#fff;padding:8px 12px;border-radius:8px;border:none}
</style>
