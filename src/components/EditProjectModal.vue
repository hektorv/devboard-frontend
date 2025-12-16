<template>
  <teleport to="body">
    <div v-if="open" class="modal-overlay">
      <div class="modal card" role="dialog" aria-modal="true">
        <h2>Edit project</h2>
        <label>Name</label>
        <input v-model="name" placeholder="Project name" />
        <label>Description</label>
        <textarea v-model="description" rows="3" />
        <div class="actions">
          <button @click="close">Cancel</button>
          <button class="primary" @click="save" :disabled="loading">Save</button>
        </div>
      </div>
    </div>
  </teleport>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { useProjectsStore } from '@/stores/projects_store'
const props = defineProps<{ open: boolean; project: any | null }>()
const emit = defineEmits(['close','saved'])

const name = ref('')
const description = ref('')
const loading = ref(false)
const store = useProjectsStore()

watch(()=>props.project, (p)=>{
  if (p) { name.value = p.name; description.value = p.description ?? '' }
})

function close(){ emit('close') }

async function save(){
  if (!props.project) return
  loading.value = true
  try {
    const updated = await store.updateProject(props.project.id, { name: name.value, description: description.value })
    emit('saved', updated)
    emit('close')
  } finally { loading.value = false }
}
</script>

<style scoped>
.modal-overlay{position:fixed;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,0.25);z-index:10000}
.modal{width:420px;padding:16px;z-index:10001}
.modal label{display:block;margin-top:8px;font-weight:600}
.modal input,.modal textarea{width:100%;padding:8px;margin-top:6px;border-radius:6px;border:1px solid #e6eef9}
.modal .actions{display:flex;gap:8px;justify-content:flex-end;margin-top:12px}
.primary{background:var(--color-primary);color:#fff;padding:8px 12px;border-radius:8px;border:none}
</style>
