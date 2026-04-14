<template>
  <div class="space-y-5">
    <div class="page-header">
      <div><h2 class="page-title">Personal</h2><p class="page-sub">Trabajadores del establecimiento</p></div>
      <div class="flex gap-3">
        <input v-model="search" class="input w-48" placeholder="Buscar…" />
        <button @click="openModal()" class="btn-primary"><PlusIcon class="w-4 h-4" /> Nuevo Trabajador</button>
      </div>
    </div>

    <div class="grid grid-cols-4 gap-4">
      <div v-for="k in kpis" :key="k.l" class="card py-3 text-center">
        <p class="text-2xl font-extrabold" :class="k.c">{{ k.v }}</p>
        <p class="text-xs text-gray-400 mt-0.5">{{ k.l }}</p>
      </div>
    </div>

    <div class="card p-0 overflow-hidden">
      <div v-if="loading" class="py-16 text-center text-sm text-gray-400">Cargando…</div>
      <BaseEmpty v-else-if="!filtered.length" icon="👥" message="No hay personal registrado" />
      <table v-else class="table-auto w-full">
        <thead><tr>
          <th>Trabajador</th><th>Cargo</th><th>Turno habitual</th>
          <th>Contrato</th><th>Fecha ingreso</th><th>Estado</th><th></th>
        </tr></thead>
        <tbody>
          <tr v-for="(p, i) in filtered" :key="p.id_personal" class="hover:bg-gray-50/50">
            <td>
              <div class="flex items-center gap-2.5">
                <div class="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold"
                  :style="{ background: colors[i % colors.length] }">
                  {{ initials(p.nombres + ' ' + p.apellidos) }}
                </div>
                <span class="font-medium text-gray-900">{{ p.nombres }} {{ p.apellidos }}</span>
              </div>
            </td>
            <td>{{ p.cargo }}</td>
            <td><span :class="turnoClass(p.turno)" class="badge">{{ p.turno }}</span></td>
            <td><span :class="contratoClass(p.tipo_contrato)" class="badge">{{ p.tipo_contrato }}</span></td>
            <td class="text-xs text-gray-400">{{ p.fecha_ingreso }}</td>
            <td><span :class="p.activo ? 'badge-green' : 'badge-red'" class="badge">{{ p.activo ? 'Activo' : 'Inactivo' }}</span></td>
            <td>
              <div class="flex gap-1.5">
                <button @click="openModal(p)" class="btn-ghost btn-sm"><PencilIcon class="w-3.5 h-3.5" /></button>
                <button @click="bajaPersonal(p.id_personal)" class="btn-danger btn-sm"><TrashIcon class="w-3.5 h-3.5" /></button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <BaseModal v-model="showModal" :title="editing ? 'Editar Trabajador' : 'Registrar Trabajador'">
      <div class="grid grid-cols-2 gap-4">
        <FormField label="Nombres"          v-model="form.nombres" />
        <FormField label="Apellidos"        v-model="form.apellidos" />
        <FormField label="DNI"              v-model="form.dni" />
        <FormField label="Fecha Nacimiento" v-model="form.fecha_nacimiento" type="date" />
        <FormField label="Cargo"            v-model="form.id_cargo" type="select"
          :options="cargos.map(c=>({value:c.id_cargo,label:c.nombre}))" placeholder="Seleccionar cargo" />
        <FormField label="Tipo Contrato"    v-model="form.tipo_contrato" type="select"
          :options="['Planilla','Honorarios','Eventual']" />
        <FormField label="Teléfono"         v-model="form.telefono" />
        <FormField label="Fecha de Ingreso" v-model="form.fecha_ingreso" type="date" />
        <FormField label="Correo"           v-model="form.correo" type="email" />
        <FormField label="Sexo"             v-model="form.sexo" type="select" :options="['M','F','Otro']" />
        <FormField label="Dirección"        v-model="form.direccion" :full="true" />
        <FormField label="Observaciones"    v-model="form.observaciones" type="textarea" :full="true" />
      </div>
      <div class="flex justify-end gap-3 mt-5 pt-4 border-t border-gray-100">
        <button @click="showModal=false" class="btn-ghost">Cancelar</button>
        <button @click="save" class="btn-primary" :disabled="saving">
          {{ saving ? 'Guardando…' : (editing ? 'Actualizar' : 'Registrar') }}
        </button>
      </div>
    </BaseModal>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useToast } from 'vue-toastification'
import { personalService } from '@/services/index'
import BaseModal from '@/components/ui/BaseModal.vue'
import BaseEmpty from '@/components/ui/BaseEmpty.vue'
import FormField from '@/components/ui/FormField.vue'
import { PlusIcon, PencilIcon, TrashIcon } from '@heroicons/vue/24/outline'
import dayjs from 'dayjs'

const toast = useToast()
const items  = ref([])
const cargos = ref([])
const loading = ref(true)
const saving  = ref(false)
const search  = ref('')
const showModal = ref(false)
const editing   = ref(null)
const colors = ['#e94560','#8b5cf6','#06d6a0','#00b4d8','#f59e0b','#6366f1']

const emptyForm = () => ({ nombres:'', apellidos:'', dni:'', fecha_nacimiento:'', sexo:'M', id_cargo:'', tipo_contrato:'Honorarios', telefono:'', correo:'', direccion:'', fecha_ingreso: dayjs().format('YYYY-MM-DD'), observaciones:'' })
const form = ref(emptyForm())

const filtered = computed(() => items.value.filter(p => {
  const q = search.value.toLowerCase()
  return !q || `${p.nombres} ${p.apellidos}`.toLowerCase().includes(q) || p.cargo?.toLowerCase().includes(q)
}))

const kpis = computed(() => [
  { l:'Total Personal',   v: items.value.length,                                        c:'text-blue-600' },
  { l:'En Planilla',      v: items.value.filter(p=>p.tipo_contrato==='Planilla').length, c:'text-emerald-600' },
  { l:'Por Honorarios',   v: items.value.filter(p=>p.tipo_contrato==='Honorarios').length, c:'text-purple-500' },
  { l:'Activos',          v: items.value.filter(p=>p.activo).length,                    c:'text-teal-600' },
])

const initials      = n => n.split(' ').map(x=>x[0]).join('').slice(0,2).toUpperCase()
const turnoClass    = t => t==='Mañana'?'badge-amber':t==='Tarde'?'badge-purple':'badge-blue'
const contratoClass = c => c==='Planilla'?'badge-teal':c==='Honorarios'?'badge-blue':'badge-gray'

function openModal(p = null) {
  editing.value = p?.id_personal || null
  form.value = p ? { ...p } : emptyForm()
  showModal.value = true
}

async function save() {
  saving.value = true
  try {
    if (editing.value) { await personalService.update(editing.value, form.value); toast.success('Actualizado') }
    else               { await personalService.create(form.value); toast.success('Trabajador registrado') }
    showModal.value = false
    await load()
  } catch (e) { toast.error(e.response?.data?.message || 'Error al guardar') }
  finally { saving.value = false }
}

async function bajaPersonal(id) {
  if (!confirm('¿Dar de baja a este trabajador?')) return
  try { await personalService.remove(id); toast.success('Dado de baja'); await load() }
  catch { toast.error('Error') }
}

async function load() {
  loading.value = true
  try {
    const [rp, rc] = await Promise.all([personalService.getAll(), personalService.getCargos()])
    items.value  = rp.data.data
    cargos.value = rc.data.data
  } catch {
    items.value = [
      { id_personal:1, nombres:'Lucía',   apellidos:'Paredes', cargo:'Enfermera', turno:'Mañana', tipo_contrato:'Planilla',   activo:true, fecha_ingreso:'2020-03-01' },
      { id_personal:2, nombres:'Jorge',   apellidos:'Mamani',  cargo:'Cuidador',  turno:'Tarde',  tipo_contrato:'Honorarios', activo:true, fecha_ingreso:'2021-06-15' },
      { id_personal:3, nombres:'Roberto', apellidos:'Vargas',  cargo:'Cuidador',  turno:'Noche',  tipo_contrato:'Honorarios', activo:true, fecha_ingreso:'2022-02-20' },
    ]
    cargos.value = [{ id_cargo:1, nombre:'Cuidador/a' },{ id_cargo:2, nombre:'Enfermero/a' },{ id_cargo:3, nombre:'Cocinera' }]
  } finally { loading.value = false }
}
onMounted(load)
</script>
