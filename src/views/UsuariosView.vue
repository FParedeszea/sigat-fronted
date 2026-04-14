<template>
  <div class="space-y-5">
    <div class="page-header">
      <div><h2 class="page-title">Usuarios</h2><p class="page-sub">Gestión de accesos y roles del sistema</p></div>
      <button @click="openModal()" class="btn-primary"><PlusIcon class="w-4 h-4" /> Nuevo Usuario</button>
    </div>
    <div class="card p-0 overflow-hidden">
      <div v-if="loading" class="py-16 text-center text-sm text-gray-400">Cargando…</div>
      <BaseEmpty v-else-if="!items.length" icon="⚙️" message="Sin usuarios registrados" />
      <table v-else class="table-auto w-full">
        <thead><tr><th>Usuario</th><th>Username</th><th>Rol</th><th>Último acceso</th><th>Estado</th><th></th></tr></thead>
        <tbody>
          <tr v-for="(u,i) in items" :key="u.id_usuario" class="hover:bg-gray-50/50">
            <td>
              <div class="flex items-center gap-2.5">
                <div class="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold"
                  :style="{ background: colors[i % colors.length] }">
                  {{ (u.nombres?.[0]||'')+(u.apellidos?.[0]||'') }}
                </div>
                <div>
                  <p class="font-medium text-gray-900 text-sm">{{ u.nombres }} {{ u.apellidos }}</p>
                  <p class="text-xs text-gray-400">{{ u.correo }}</p>
                </div>
              </div>
            </td>
            <td class="font-mono text-xs text-gray-500">{{ u.username }}</td>
            <td><span :class="rolClass(u.rol)" class="badge">{{ u.rol }}</span></td>
            <td class="text-xs text-gray-400">{{ u.ultimo_acceso || 'Nunca' }}</td>
            <td><span :class="u.activo?'badge-green':'badge-red'" class="badge">{{ u.activo?'Activo':'Inactivo' }}</span></td>
            <td>
              <div class="flex gap-1.5">
                <button @click="openModal(u)" class="btn-ghost btn-sm"><PencilIcon class="w-3.5 h-3.5" /></button>
                <button @click="desactivar(u.id_usuario)" class="btn-danger btn-sm" title="Desactivar"><LockClosedIcon class="w-3.5 h-3.5" /></button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <BaseModal v-model="showModal" :title="editing?'Editar Usuario':'Nuevo Usuario'">
      <div class="grid grid-cols-2 gap-4">
        <FormField label="Nombres"    v-model="form.nombres" />
        <FormField label="Apellidos"  v-model="form.apellidos" />
        <FormField label="Correo"     v-model="form.correo" type="email" />
        <FormField label="Username"   v-model="form.username" />
        <FormField v-if="!editing" label="Contraseña" v-model="form.password" type="password" />
        <FormField label="Rol" v-model="form.id_rol" type="select"
          :options="roles.map(r=>({value:r.id_rol,label:r.nombre}))" placeholder="Seleccionar rol" />
      </div>
      <div class="flex justify-end gap-3 mt-5 pt-4 border-t border-gray-100">
        <button @click="showModal=false" class="btn-ghost">Cancelar</button>
        <button @click="save" class="btn-primary" :disabled="saving">{{ saving?'Guardando…':(editing?'Actualizar':'Crear Usuario') }}</button>
      </div>
    </BaseModal>
  </div>
</template>
<script setup>
import { ref, onMounted } from 'vue'
import { useToast } from 'vue-toastification'
import { usuariosService } from '@/services/index'
import BaseModal from '@/components/ui/BaseModal.vue'
import BaseEmpty from '@/components/ui/BaseEmpty.vue'
import FormField from '@/components/ui/FormField.vue'
import { PlusIcon, PencilIcon, LockClosedIcon } from '@heroicons/vue/24/outline'

const toast = useToast()
const items   = ref([])
const roles   = ref([])
const loading = ref(true)
const saving  = ref(false)
const showModal = ref(false)
const editing   = ref(null)
const colors = ['#e94560','#8b5cf6','#06d6a0','#00b4d8','#f59e0b','#6366f1']

const emptyForm = () => ({ nombres:'', apellidos:'', correo:'', username:'', password:'', id_rol:'' })
const form = ref(emptyForm())

const rolClass = r => r==='Administrador'?'badge-red':r==='Administrativo'?'badge-blue':'badge-gray'

function openModal(u = null) {
  editing.value   = u?.id_usuario || null
  form.value      = u ? { ...u } : emptyForm()
  showModal.value = true
}

async function save() {
  saving.value = true
  try {
    if (editing.value) { await usuariosService.update(editing.value, form.value); toast.success('Usuario actualizado') }
    else               { await usuariosService.create(form.value); toast.success('Usuario creado') }
    showModal.value = false; await load()
  } catch (e) { toast.error(e.response?.data?.message || 'Error') }
  finally { saving.value = false }
}

async function desactivar(id) {
  if (!confirm('¿Desactivar este usuario?')) return
  try { await usuariosService.remove(id); toast.success('Usuario desactivado'); await load() }
  catch { toast.error('Error') }
}

async function load() {
  loading.value = true
  try {
    const [ru, rr] = await Promise.all([usuariosService.getAll(), usuariosService.getRoles()])
    items.value = ru.data.data
    roles.value = rr.data.data
  } catch {
    items.value = [
      { id_usuario:1, nombres:'Carlos', apellidos:'Méndez', correo:'admin@casahogar.pe', username:'admin', rol:'Administrador',  activo:true },
      { id_usuario:2, nombres:'María',  apellidos:'Torres',  correo:'maria@casahogar.pe', username:'maria', rol:'Administrativo', activo:true },
    ]
    roles.value = [{ id_rol:1, nombre:'Administrador' },{ id_rol:2, nombre:'Administrativo' },{ id_rol:3, nombre:'Operativo' }]
  } finally { loading.value = false }
}
onMounted(load)
</script>
