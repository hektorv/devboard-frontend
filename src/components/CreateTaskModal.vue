<template>
  <teleport to="body">
    <div v-if="open" class="modal-overlay">
      <div class="modal card" role="dialog" aria-modal="true">
        <h2>Create task</h2>
        <label>Title</label>
        <input v-model="title" placeholder="Task title" />
        <div v-if="fieldErrors.title" class="field-error">{{ fieldErrors.title }}</div>
        <label>Description</label>
        <textarea v-model="description" rows="3" />
        <div v-if="fieldErrors.description" class="field-error">{{ fieldErrors.description }}</div>
        <label>Assignee</label>
        <select v-model="assignee">
          <option :value="null">-- Unassigned --</option>
          <option v-for="u in users.users" :key="u.id" :value="u.id">{{ u.display_name || u.email }}</option>
        </select>
        <div v-if="fieldErrors.assignee_user_id" class="field-error">{{ fieldErrors.assignee_user_id }}</div>
        <div v-if="error" class="error">{{ error }}</div>
        <div class="actions">
          <button @click="close">Cancel</button>
          <button class="primary" @click="save" :disabled="loading || !projectIdUsed">Create</button>
        </div>
      </div>
    </div>
  </teleport>
</template>

<script setup lang="ts">
import { ref, watch, onMounted } from 'vue'
import { useTasksStore } from '@/stores/tasks_store'
import { useProjectsStore } from '@/stores/projects_store'
import { useUsersStore } from '@/stores/users_store'

const props = defineProps<{ open: boolean; projectId?: number | null }>()
const emit = defineEmits(['close','created'])

import { computed } from 'vue'
const title = ref('')
const description = ref('')
const assignee = ref<number | null>(null)
const priority = ref('MEDIUM') // Valor predeterminado válido para priority
const loading = ref(false)
const error = ref('')
const fieldErrors = ref<Record<string,string>>({})
const tasks = useTasksStore()
const projects = useProjectsStore()
const users = useUsersStore()
const projectIdUsed = computed(() => props.projectId ?? projects.currentProjectId)

onMounted(()=> users.fetchUsers())

watch(()=>props.projectId, (p)=>{
  error.value = ''
  fieldErrors.value = {}
})

function close(){ emit('close') }

async function save(){
  loading.value = true
  error.value = ''
  fieldErrors.value = {}
  // client-side validation
  if (!title.value || title.value.trim().length === 0) { fieldErrors.value.title = 'Title is required'; loading.value = false; return }
  if (title.value.length > 255) { fieldErrors.value.title = 'Title must be at most 255 characters'; loading.value = false; return }
  if (assignee.value) {
    const u = users.users.find(x => x.id === assignee.value)
    if (!u) { fieldErrors.value.assignee_user_id = 'Selected assignee not found'; loading.value = false; return }
    if (!u.is_active) { fieldErrors.value.assignee_user_id = 'Selected user is inactive'; loading.value = false; return }
  }

  try {
    const projectId = projectIdUsed.value
    console.log('Debug: projectIdUsed', projectIdUsed.value)
    if (!projectId) { error.value = 'Select a project first'; return }
    const payload: any = { 
      title: title.value, 
      description: description.value, 
      assignee_user_id: assignee.value, 
      priority: priority.value // Asegurar que priority se incluya correctamente
    }
    console.log('Debug: Payload enviado al backend', payload);
    const created = await tasks.createTask(projectId, payload)
    emit('created', created)
    emit('close')
  } catch (e: any) {
    fieldErrors.value = {}
    let mapped = false
    // parse validation arrays (FastAPI) or standard error response
    if (Array.isArray(e)) {
      const first = e[0]
      if (first?.loc && Array.isArray(first.loc)) {
        const field = first.loc[first.loc.length-1]
        fieldErrors.value[field] = first.msg || JSON.stringify(first)
        mapped = true
      }
      if (!mapped) error.value = first?.msg || JSON.stringify(e)
    } else if (e?.detail && Array.isArray(e.detail)) {
      const first = e.detail[0]
      if (first?.loc && Array.isArray(first.loc)) {
        const field = first.loc[first.loc.length-1]
        fieldErrors.value[field] = first.msg || JSON.stringify(first)
        mapped = true
      }
      if (!mapped) error.value = first?.msg || JSON.stringify(e.detail)
    } else {
      error.value = e?.message || e?.error_code || 'failed to create task'
    }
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
.field-error{color:var(--color-danger,#c9302c);font-size:13px;margin-top:6px}
</style>
