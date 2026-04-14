<template>
  <div class="space-y-5">
    <div class="page-header">
      <div><h2 class="page-title">Turnos & Horarios</h2><p class="page-sub">Asignación y control de turnos</p></div>
      <div class="flex items-center gap-3">
        <!-- Vista toggle -->
        <div class="flex bg-gray-100 rounded-lg p-1 gap-1">
          <button @click="vista='lista'"  :class="vista==='lista'  ? 'bg-white shadow-sm text-gray-900' : 'text-gray-400'"
            class="px-3 py-1.5 rounded-md text-xs font-semibold transition-all">Lista</button>
          <button @click="vista='semana'" :class="vista==='semana' ? 'bg-white shadow-sm text-gray-900' : 'text-gray-400'"
            class="px-3 py-1.5 rounded-md text-xs font-semibold transition-all">Semana</button>
        </div>
        <button @click="openModal()" class="btn-primary"><PlusIcon class="w-4 h-4" /> Asignar Turno</button>
      </div>
    </div>

    <!-- Filtros rápidos -->
    <div class="flex gap-3">
      <input v-model="filtroFecha" type="date" class="input w-44" />
      <select v-model="filtroPersonal" class="input w-44">
        <option value="">Todo el personal</option>
        <option v-for="p in personalList" :key="p.id_personal" :value="p.id_personal">
          {{ p.nombres }} {{ p.apellidos }}
        </option>
      </select>
      <select v-model="filtroEstado" class="input w-36">
        <option value="">Todos los estados</option>
        <option>Programado</option><option>Completado</option><option>Cancelado</option>
      </select>
      <button @click="resetFiltros" class="btn-ghost text-xs">Limpiar</button>
    </div>

    <!-- Lista -->
    <div v-if="vista==='lista'" class="card p-0 overflow-hidden">
      <div v-if="loading" class="py-16 text-center text-sm text-gray-400">Cargando…</div>
      <BaseEmpty v-else-if="!filteredTurnos.length" icon="🗓" message="No hay turnos con estos filtros" />
      <table v-else class="table-auto w-full">
        <thead><tr>
          <th>Personal</th><th>Cargo</th><th>Fecha</th><th>Tipo</th><th>Horario</th><th>Estado</th><th></th>
        </tr></thead>
        <tbody>
          <tr v-for="(t,i) in filteredTurnos" :key="t.id_turno" class="hover:bg-gray-50/50">
            <td>
              <div class="flex items-center gap-2.5">
                <div class="w-7 h-7 rounded-full flex items-center justify-center text-white text-[10px] font-bold"
                  :style="{ background: colors[i % colors.length] }">
                  {{ initials(t.personal) }}
                </div>
                <span class="text-sm font-medium text-gray-900">{{ t.personal }}</span>
              </div>
            </td>
            <td class="text-gray-500 text-xs">{{ t.cargo }}</td>
            <td class="text-xs text-gray-400">{{ t.fecha }}</td>
            <td><span :class="tipoClass(t.tipo_turno || t.tipo)" class="badge">{{ t.tipo_turno || t.tipo }}</span></td>
            <td class="font-mono text-xs text-gray-600">{{ t.hora_inicio }} – {{ t.hora_fin }}</td>
            <td><span :class="estadoClass(t.estado)" class="badge">{{ t.estado }}</span></td>
            <td>
              <div class="flex gap-1.5">
                <button @click="openModal(t)" class="btn-ghost btn-sm"><PencilIcon class="w-3.5 h-3.5" /></button>
                <button @click="cancelarTurno(t.id_turno)" class="btn-danger btn-sm"><XMarkIcon class="w-3.5 h-3.5" /></button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Semana visual -->
    <div v-else class="card overflow-x-auto">
      <div class="grid min-w-[700px]" style="grid-template-columns: 90px repeat(7, 1fr); gap:1px; background:#f3f4f6; border-radius:8px; overflow:hidden;">
        <div class="bg-navy-900 text-white text-[10px] font-bold uppercase p-2 text-center">Turno</div>
        <div v-for="d in dias" :key="d" class="bg-navy-900 text-white text-[10px] font-bold uppercase p-2 text-center">{{ d }}</div>
        <template v-for="(h, hi) in horarios" :key="hi">
          <div class="bg-gray-50 text-gray-500 text-[10px] font-semibold flex items-center justify-center text-center p-2 leading-tight">{{ h }}</div>
          <div v-for="di in 7" :key="di" class="bg-white p-1.5 min-h-[40px] flex flex-wrap gap-0.5">
            <span v-if="sched[hi][di-1] !== '—'"
              :class="hi===0?'bg-amber-100 text-amber-800':hi===1?'bg-purple-100 text-purple-800':'bg-blue-100 text-blue-800'"
              class="text-[10px] font-bold px-1.5 py-0.5 rounded">{{ sched[hi][di-1] }}</span>
            <span v-else class="text-gray-200 text-[10px]">—</span>
          </div>
        </template>
      </div>
      <div class="flex gap-4 mt-3 text-xs text-gray-500">
        <span class="flex items-center gap-1.5"><span class="w-3 h-3 rounded bg-amber-100 border border-amber-200 inline-block"></span>Mañana</span>
        <span class="flex items-center gap-1.5"><span class="w-3 h-3 rounded bg-purple-100 border border-purple-200 inline-block"></span>Tarde</span>
        <span class="flex items-center gap-1.5"><span class="w-3 h-3 rounded bg-blue-100 border border-blue-200 inline-block"></span>Noche</span>
      </div>
    </div>

    <!-- Modal -->
    <BaseModal v-model="showModal" :title="editing ? 'Editar Turno' : 'Asignar Turno'">
      <div class="grid grid-cols-2 gap-4">
        <FormField label="Personal" v-model="form.id_personal" type="select"
          :options="personalList.map(p=>({value:p.id_personal,label:`${p.nombres} ${p.apellidos}`}))" placeholder="Seleccionar" />
        <FormField label="Tipo de Turno" v-model="form.id_tipo_turno" type="select"
          :options="tiposTurno.map(t=>({value:t.id_tipo_turno,label:`${t.nombre} (${t.hora_inicio}–${t.hora_fin})`}))" placeholder="Seleccionar" />
        <FormField label="Fecha" v-model="form.fecha" type="date" />
        <FormField label="Estado" v-model="form.estado" type="select"
          :options="['Programado','Completado','Ausente','Cancelado']" />
        <FormField label="Observaciones" v-model="form.observaciones" type="textarea" :full="true" />
      </div>
      <div class="flex justify-end gap-3 mt-5 pt-4 border-t border-gray-100">
        <button @click="showModal=false" class="btn-ghost">Cancelar</button>
        <button @click="save" class="btn-primary" :disabled="saving">{{ saving?'Guardando…':(editing?'Actualizar':'Asignar') }}</button>
      </div>
    </BaseModal>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useToast } from 'vue-toastification'
import { turnosService, personalService } from '@/services/index'
import BaseModal from '@/components/ui/BaseModal.vue'
import BaseEmpty from '@/components/ui/BaseEmpty.vue'
import FormField from '@/components/ui/FormField.vue'
import { PlusIcon, PencilIcon, XMarkIcon } from '@heroicons/vue/24/outline'
import dayjs from 'dayjs'

const toast = useToast()
const items       = ref([])
const personalList= ref([])
const tiposTurno  = ref([])
const loading = ref(true)
const saving  = ref(false)
const vista   = ref('lista')
const showModal = ref(false)
const editing   = ref(null)
const filtroFecha   = ref('')
const filtroPersonal= ref('')
const filtroEstado  = ref('')

const dias    = ['Lun 7','Mar 8','Mié 9','Jue 10','Vie 11','Sáb 12','Dom 13']
const horarios= ['07:00 – 15:00','15:00 – 23:00','23:00 – 07:00']
const sched   = [['LP','JM','RV','LP','ÁT','LP','—'],['—','JM','RV','JM','ÁT','—','JM'],['RV','RV','—','RV','—','RV','RV']]
const colors  = ['#e94560','#8b5cf6','#06d6a0','#00b4d8','#f59e0b','#6366f1']

const emptyForm = () => ({ id_personal:'', id_tipo_turno:'', fecha: dayjs().format('YYYY-MM-DD'), estado:'Programado', observaciones:'' })
const form = ref(emptyForm())

const filteredTurnos = computed(() => items.value.filter(t => {
  if (filtroFecha.value    && t.fecha !== filtroFecha.value)                          return false
  if (filtroPersonal.value && t.id_personal != filtroPersonal.value)                  return false
  if (filtroEstado.value   && t.estado !== filtroEstado.value)                        return false
  return true
}))

const initials   = n => (n||'?').split(' ').map(x=>x[0]).join('').slice(0,2).toUpperCase()
const tipoClass  = t => t==='Mañana'?'badge-amber':t==='Tarde'?'badge-purple':'badge-blue'
const estadoClass= e => e==='Completado'?'badge-green':e==='Cancelado'?'badge-red':'badge-teal'
const resetFiltros = () => { filtroFecha.value=''; filtroPersonal.value=''; filtroEstado.value='' }

function openModal(t = null) {
  editing.value   = t?.id_turno || null
  form.value      = t ? { ...t } : emptyForm()
  showModal.value = true
}

async function save() {
  saving.value = true
  try {
    if (editing.value) { await turnosService.update(editing.value, form.value); toast.success('Turno actualizado') }
    else               { await turnosService.create(form.value); toast.success('Turno asignado') }
    showModal.value = false; await load()
  } catch (e) { toast.error(e.response?.data?.message || 'Error al guardar') }
  finally { saving.value = false }
}

async function cancelarTurno(id) {
  if (!confirm('¿Cancelar este turno?')) return
  try { await turnosService.remove(id); toast.success('Turno cancelado'); await load() }
  catch { toast.error('Error') }
}

async function load() {
  loading.value = true
  try {
    const [rt, rp, rtt] = await Promise.all([turnosService.getAll(), personalService.getAll(), turnosService.getTipos()])
    items.value        = rt.data.data
    personalList.value = rp.data.data
    tiposTurno.value   = rtt.data.data
  } catch {
    items.value = [
      { id_turno:1, personal:'Lucía Paredes', cargo:'Enfermera', fecha:'2026-04-10', tipo:'Mañana', hora_inicio:'07:00', hora_fin:'15:00', estado:'Programado' },
      { id_turno:2, personal:'Jorge Mamani',  cargo:'Cuidador',  fecha:'2026-04-10', tipo:'Tarde',  hora_inicio:'15:00', hora_fin:'23:00', estado:'Programado' },
    ]
    personalList.value = []
    tiposTurno.value   = [{ id_tipo_turno:1, nombre:'Mañana', hora_inicio:'07:00', hora_fin:'15:00' }]
  } finally { loading.value = false }
}
onMounted(load)
</script>
