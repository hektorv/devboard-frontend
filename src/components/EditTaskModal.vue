<template>
  <teleport to="body">
    <div v-if="open" class="modal-overlay">
      <div class="modal card" role="dialog" aria-modal="true">
        <h2>Edit task</h2>
        <label>Title</label>
        <input v-model="title" placeholder="Task title" />
        <div v-if="fieldErrors.title" class="field-error">{{ fieldErrors.title }}</div>
        <label>Description</label>
        <textarea v-model="description" rows="3" />
        <div v-if="fieldErrors.description" class="field-error">{{ fieldErrors.description }}</div>
        <label for="assignee-select">Assignee</label>
        <select id="assignee-select" v-model="assignee">
          <option :value="null">-- Unassigned --</option>
          <option v-for="u in users.users" :key="u.id" :value="u.id">{{ u.display_name || u.email }}</option>
        </select>
        <div v-if="fieldErrors.assignee_user_id" class="field-error">{{ fieldErrors.assignee_user_id }}</div>
        <label for="status-select">Status</label>
        <select id="status-select" v-model="status">
          <option value="BACKLOG">Backlog</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="DONE">Done</option>
        </select>
        <div v-if="fieldErrors.status" class="field-error">{{ fieldErrors.status }}</div>
        <div v-if="error" class="error">{{ error }}</div>
        <div class="actions">
          <button @click="close">Cancel</button>
          <button class="primary" @click="save" :disabled="loading">Save</button>
        </div>
      </div>
    </div>
  </teleport>
</template>

<script setup lang="ts">
import { ref, watch, onMounted } from 'vue'
import { useTasksStore } from '@/stores/tasks_store'
import { useUsersStore } from '@/stores/users_store'

const props = defineProps<{ open: boolean; projectId: number; task: any | null }>()
const emit = defineEmits(['close','saved'])

const title = ref('')
const description = ref('')
const assignee = ref<number | null>(null)
const status = ref('BACKLOG')
const loading = ref(false)
const tasks = useTasksStore()
const users = useUsersStore()
const error = ref('')
const fieldErrors = ref<Record<string,string>>({})

watch(()=>props.task, (t)=>{
  if (t) {
    title.value = t.title
    description.value = t.description ?? ''
    assignee.value = t.assignee_user_id ?? null
    status.value = t.status ?? 'BACKLOG'
    error.value = ''
    fieldErrors.value = {}
  }
})

onMounted(()=> users.fetchUsers())

function close(){ emit('close') }

async function save(){
  console.log('Debug: Save function triggered');
  console.log('Debug: Validation state', { title: title.value, assignee: assignee.value, fieldErrors: fieldErrors.value });
  
  if (!props.task) return
  loading.value = true
  // client-side validation
  fieldErrors.value = {}
  error.value = ''
  if (!title.value || title.value.trim().length === 0) { fieldErrors.value.title = 'Title is required'; loading.value = false; return }
  if (title.value.length > 255) { fieldErrors.value.title = 'Title must be at most 255 characters'; loading.value = false; return }
  if (assignee.value) {
    const u = users.users.find(x => x.id === assignee.value)
    if (!u) { fieldErrors.value.assignee_user_id = 'Selected assignee not found'; loading.value = false; return }
    if (!u.is_active) { fieldErrors.value.assignee_user_id = 'Selected user is inactive'; loading.value = false; return }
  }

  try {
    console.log('Debug: updateTask payload', { title: title.value, description: description.value, assignee_user_id: assignee.value, status: status.value })
    const updated = await tasks.updateTask(props.projectId, props.task.id, { title: title.value, description: description.value, assignee_user_id: assignee.value, status: status.value })
    emit('saved', updated)
    emit('close')
  } catch (e: any) {
    fieldErrors.value = {}
    let mapped = false
    if (Array.isArray(e)) {
      // FastAPI style validation list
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
      error.value = e?.message ?? e?.error_code ?? 'failed to save'
    }
  } finally { loading.value = false }
}
</script>

<style scoped>
.modal-overlay{position:fixed;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,0.25);z-index:10000}
.modal{width:420px;padding:16px;z-index:10001}
.modal label{display:block;margin-top:8px;font-weight:600}
.modal input,.modal textarea, .modal select{width:100%;padding:8px;margin-top:6px;border-radius:6px;border:1px solid #e6eef9}
.modal .actions{display:flex;gap:8px;justify-content:flex-end;margin-top:12px}
.primary{background:var(--color-primary);color:#fff;padding:8px 12px;border-radius:8px;border:none}
</style>
