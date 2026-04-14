<template>
  <div class="space-y-5">

    <!-- Header -->
    <div class="page-header">
      <div>
        <h2 class="page-title">Pacientes</h2>
        <p class="page-sub">{{ total }} residentes registrados</p>
      </div>
      <div class="flex items-center gap-3">
        <input v-model="search" type="text" placeholder="Buscar nombre o DNI…" class="input w-52" />
        <select v-model="filtroEstado" class="input w-36">
          <option value="">Todos</option>
          <option>Activo</option><option>Alta</option><option>Fallecido</option>
        </select>
        <button v-if="auth.isAdminOper" @click="openModal()" class="btn-primary">
          <PlusIcon class="w-4 h-4" /> Nuevo Paciente
        </button>
      </div>
    </div>

    <!-- KPI strip -->
    <div class="grid grid-cols-4 gap-4">
      <div v-for="k in kpis" :key="k.label" class="card py-3 text-center">
        <p class="text-2xl font-extrabold" :class="k.color">{{ k.value }}</p>
        <p class="text-xs text-gray-400 mt-0.5">{{ k.label }}</p>
      </div>
    </div>

    <!-- Table -->
    <div class="card p-0 overflow-hidden">
      <div v-if="loading" class="py-16 text-center text-sm text-gray-400">Cargando…</div>
      <BaseEmpty v-else-if="!filtered.length" icon="🧑‍🦳" message="No se encontraron pacientes" />
      <table v-else class="table-auto w-full">
        <thead>
          <tr>
            <th>Paciente</th><th>Edad</th><th>DNI</th><th>Dependencia</th>
            <th>Responsable</th><th>Ingreso</th><th>Estado</th>
            <th v-if="auth.isAdminOper"></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(p, i) in filtered" :key="p.id_paciente" class="hover:bg-gray-50/50 transition-colors">
            <td>
              <div class="flex items-center gap-2.5">
                <div class="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                  :style="{ background: avatarColor(i) }">
                  {{ initials(p.nombres + ' ' + p.apellidos) }}
                </div>
                <span class="font-medium text-gray-900">{{ p.nombres }} {{ p.apellidos }}</span>
              </div>
            </td>
            <td>{{ calcEdad(p.fecha_nacimiento) }} años</td>
            <td class="font-mono text-xs">{{ p.dni }}</td>
            <td>
              <span :class="depClass(p.nivel_dependencia)" class="badge">{{ p.nivel_dependencia }}</span>
            </td>
            <td class="text-gray-500">{{ p.responsable || '—' }}</td>
            <td class="text-gray-400 text-xs">{{ p.fecha_ingreso }}</td>
            <td><span :class="estClass(p.estado)" class="badge">{{ p.estado }}</span></td>
            <td v-if="auth.isAdminOper">
              <div class="flex items-center gap-1.5">
                <button @click="openModal(p)" class="btn-ghost btn-sm">
                  <PencilIcon class="w-3.5 h-3.5" />
                </button>
                <button @click="darAlta(p.id_paciente)" class="btn-danger btn-sm" title="Dar de alta">
                  <ArrowRightIcon class="w-3.5 h-3.5" />
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Modal -->
    <BaseModal v-model="showModal" :title="editing ? 'Editar Paciente' : 'Registrar Paciente'">
      <div class="grid grid-cols-2 gap-4">
        <FormField label="Nombres"          v-model="form.nombres"          />
        <FormField label="Apellidos"        v-model="form.apellidos"        />
        <FormField label="DNI"              v-model="form.dni"              />
        <FormField label="Fecha Nacimiento" v-model="form.fecha_nacimiento" type="date" />
        <FormField label="Sexo"             v-model="form.sexo"             type="select"
          :options="['M','F','Otro']" />
        <FormField label="Fecha de Ingreso" v-model="form.fecha_ingreso"    type="date" />
        <FormField label="Teléfono"         v-model="form.telefono"         />
        <FormField label="Correo"           v-model="form.correo"           type="email" />
        <FormField label="Nivel Dependencia" v-model="form.nivel_dependencia" type="select"
          :options="['Independiente','Semidependiente','Dependiente']" />
        <FormField label="Estado"           v-model="form.estado"           type="select"
          :options="['Activo','Alta','Fallecido','Traslado']" />
        <FormField label="Dirección origen" v-model="form.direccion_origen" :full="true" />
        <FormField label="Observaciones"    v-model="form.observaciones"    type="textarea" :full="true" />
      </div>
      <div class="flex justify-end gap-3 mt-5 pt-4 border-t border-gray-100">
        <button @click="showModal = false" class="btn-ghost">Cancelar</button>
        <button @click="save" class="btn-primary" :disabled="saving">
          <span v-if="saving" class="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          {{ saving ? 'Guardando…' : (editing ? 'Actualizar' : 'Registrar') }}
        </button>
      </div>
    </BaseModal>

  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useToast } from 'vue-toastification'
import { useAuthStore } from '@/stores/auth.store'
import { pacientesService } from '@/services/index'
import BaseModal from '@/components/ui/BaseModal.vue'
import BaseEmpty from '@/components/ui/BaseEmpty.vue'
import FormField from '@/components/ui/FormField.vue'
import { PlusIcon, PencilIcon, ArrowRightIcon } from '@heroicons/vue/24/outline'
import dayjs from 'dayjs'

const auth    = useAuthStore()
const toast   = useToast()
const items   = ref([])
const loading = ref(true)
const saving  = ref(false)
const search  = ref('')
const filtroEstado = ref('')
const showModal = ref(false)
const editing = ref(null)

const emptyForm = () => ({
  nombres:'', apellidos:'', dni:'', fecha_nacimiento:'', sexo:'M',
  fecha_ingreso: dayjs().format('YYYY-MM-DD'), telefono:'', correo:'',
  nivel_dependencia:'Semidependiente', estado:'Activo', direccion_origen:'', observaciones:'',
})
const form = ref(emptyForm())

const total    = computed(() => items.value.length)
const filtered = computed(() => items.value.filter(p => {
  const q = search.value.toLowerCase()
  const match = !q || `${p.nombres} ${p.apellidos}`.toLowerCase().includes(q) || p.dni?.includes(q)
  const est   = !filtroEstado.value || p.estado === filtroEstado.value
  return match && est
}))

const kpis = computed(() => [
  { label:'Total',          value: items.value.length,                                           color:'text-blue-600' },
  { label:'Activos',        value: items.value.filter(p=>p.estado==='Activo').length,             color:'text-emerald-600' },
  { label:'Dependientes',   value: items.value.filter(p=>p.nivel_dependencia==='Dependiente').length, color:'text-red-500' },
  { label:'Alta / Egresados', value: items.value.filter(p=>p.estado==='Alta').length,            color:'text-purple-500' },
])

const avatarColors = ['#e94560','#8b5cf6','#06d6a0','#00b4d8','#f59e0b','#6366f1']
const avatarColor  = i => avatarColors[i % avatarColors.length]
const initials     = n => n.split(' ').map(x=>x[0]).join('').slice(0,2).toUpperCase()
const calcEdad     = dob => dob ? dayjs().diff(dayjs(dob), 'year') : '—'
const depClass     = d => d==='Dependiente'?'badge-red':d==='Semidependiente'?'badge-amber':'badge-green'
const estClass     = e => e==='Activo'?'badge-green':e==='Alta'?'badge-gray':'badge-red'

function openModal(p = null) {
  editing.value = p?.id_paciente || null
  form.value = p ? { ...p } : emptyForm()
  showModal.value = true
}

async function save() {
  saving.value = true
  try {
    if (editing.value) {
      await pacientesService.update(editing.value, form.value)
      toast.success('Paciente actualizado')
    } else {
      await pacientesService.create(form.value)
      toast.success('Paciente registrado')
    }
    showModal.value = false
    await load()
  } catch (e) {
    toast.error(e.response?.data?.message || 'Error al guardar')
  } finally {
    saving.value = false
  }
}

async function darAlta(id) {
  if (!confirm('¿Dar de alta a este paciente?')) return
  try {
    await pacientesService.remove(id)
    toast.success('Paciente dado de alta')
    await load()
  } catch { toast.error('Error al actualizar') }
}

async function load() {
  loading.value = true
  try {
    const res = await pacientesService.getAll()
    items.value = res.data.data
  } catch {
    // fallback demo
    items.value = [
      { id_paciente:1, nombres:'Rosa',   apellidos:'Villanueva', dni:'40123456', fecha_nacimiento:'1948-03-10', nivel_dependencia:'Dependiente',    estado:'Activo', responsable:'Luis V.',  fecha_ingreso:'2023-05-12' },
      { id_paciente:2, nombres:'Manuel', apellidos:'Rodríguez',  dni:'31456789', fecha_nacimiento:'1944-07-22', nivel_dependencia:'Semidependiente', estado:'Activo', responsable:'Ana R.',   fecha_ingreso:'2022-11-03' },
      { id_paciente:3, nombres:'Carmen', apellidos:'López',      dni:'20987654', fecha_nacimiento:'1951-01-05', nivel_dependencia:'Independiente',   estado:'Activo', responsable:'Pedro L.', fecha_ingreso:'2024-01-20' },
    ]
  } finally {
    loading.value = false
  }
}
onMounted(load)
</script>
