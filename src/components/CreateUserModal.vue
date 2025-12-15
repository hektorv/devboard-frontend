<template>
  <div class="modal-overlay" v-if="open">
    <div class="modal">
      <h3>Create User</h3>
      <label>
        Display name
        <input v-model="form.display_name" aria-label="Display name" />
      </label>
      <label>
        Email
        <input v-model="form.email" aria-label="Email" />
      </label>
      <div class="actions">
        <button @click="onCancel">Cancel</button>
        <button @click="onCreate" :disabled="loading">Create</button>
      </div>
      <div v-if="error" class="error">{{ error }}</div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useUsersStore } from '@/stores/users_store'
const props = defineProps<{ open: boolean }>()
const emit = defineEmits(['close', 'created'])

const form = ref({ display_name: '', email: '' })
const loading = ref(false)
const error = ref<string | null>(null)

function validate() {
  error.value = null
  if (!form.value.display_name || form.value.display_name.trim().length < 2) {
    error.value = 'Display name is required (min 2 chars)'
    return false
  }
  const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!form.value.email || !emailRe.test(form.value.email)) {
    error.value = 'Please enter a valid email address'
    return false
  }
  return true
}

function onCancel() { emit('close') }

async function onCreate() {
  loading.value = true
  try {
    if (!validate()) return
    const store = useUsersStore()
    const created = await store.createUser({ name: form.value.name, email: form.value.email })
    emit('created', created)
    emit('close')
  } catch (e: any) {
    if (e && typeof e === 'object') {
      if (e.message) error.value = e.message
      else if (e.error_code) error.value = e.error_code
      else if (e.detail && Array.isArray(e.detail) && e.detail[0]?.msg) error.value = e.detail[0].msg
      else error.value = 'An error occurred'
    }
  } finally { loading.value = false }
}
</script>

<style scoped>
.modal-overlay{position:fixed;inset:0;background:rgba(0,0,0,0.4);display:flex;align-items:center;justify-content:center}
.modal{background:#fff;padding:16px;border-radius:8px;width:320px}
.modal label{display:block;margin-bottom:8px}
.actions{display:flex;gap:8px;justify-content:flex-end}
.error{color:#b91c1c;margin-top:8px}
</style>
