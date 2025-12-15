<template>
  <div class="modal-overlay" v-if="open">
    <div class="modal">
      <h3>Create User</h3>
      <label>
        Name
        <input v-model="form.name" />
      </label>
      <label>
        Email
        <input v-model="form.email" />
      </label>
      <div class="actions">
        <button @click="onCancel">Cancel</button>
        <button @click="onCreate" :disabled="loading">Create</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useUsersStore } from '@/stores/users_store'
const props = defineProps<{ open: boolean }>()
const emit = defineEmits(['close', 'created'])

const form = ref({ name: '', email: '' })
const loading = ref(false)

function onCancel() { emit('close') }

async function onCreate() {
  loading.value = true
  try {
    const store = useUsersStore()
    const created = await store.createUser({ name: form.value.name, email: form.value.email })
    emit('created', created)
    emit('close')
  } catch (e) {
    // TODO: show error UI
  } finally { loading.value = false }
}
</script>

<style scoped>
.modal-overlay{position:fixed;inset:0;background:rgba(0,0,0,0.4);display:flex;align-items:center;justify-content:center}
.modal{background:#fff;padding:16px;border-radius:8px;width:320px}
.modal label{display:block;margin-bottom:8px}
.actions{display:flex;gap:8px;justify-content:flex-end}
</style>
