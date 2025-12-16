<template>
  <div class="modal-overlay" v-if="open">
    <div class="modal">
      <div class="modal-header">
        <h3>Edit User</h3>
        <button class="close" @click="onCancel">×</button>
      </div>
      <form @submit.prevent="onSave">
        <label>
          Display name
          <input v-model="form.display_name" aria-label="Display name" />
        </label>
        <label>
          Email
          <input v-model="form.email" aria-label="Email" />
        </label>
        <div class="actions">
          <button type="button" @click="onCancel">Cancel</button>
          <button type="submit" :disabled="loading">Save</button>
        </div>
        <div v-if="error" class="error">{{ error }}</div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { useUsersStore } from '@/stores/users_store'
import type { User } from '@/domain/types'

const props = defineProps<{ open: boolean, user: User | null }>()
const emit = defineEmits(['close', 'saved'])

const form = ref({ display_name: '', email: '' })
const loading = ref(false)
const error = ref<string | null>(null)

watch(()=>props.user, (u)=>{
  if (u) form.value = { display_name: u.display_name, email: u.email ?? '' }
})

function onCancel(){ emit('close') }

async function onSave(){
  loading.value = true
  error.value = null
  try{
    const store = useUsersStore()
    if (!props.user) throw new Error('no user')
    const updated = await store.updateUser(props.user.id, { display_name: form.value.display_name, email: form.value.email })
    emit('saved', updated)
    emit('close')
  } catch(e: any){
    error.value = e?.message || e?.detail?.message || e?.error_code || 'An error occurred'
  } finally { loading.value = false }
}
</script>

<style scoped>
.modal-overlay{position:fixed;inset:0;background:rgba(0,0,0,0.35);display:flex;align-items:center;justify-content:center}
.modal{background:#fff;padding:16px;border-radius:10px;width:360px}
.modal-header{display:flex;justify-content:space-between;align-items:center}
.close{background:transparent;border:none;font-size:20px}
label{display:block;margin-top:8px}
.actions{display:flex;justify-content:flex-end;gap:8px;margin-top:12px}
.error{color:var(--color-danger);margin-top:8px}
</style>
