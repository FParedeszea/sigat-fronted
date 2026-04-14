<template>
  <div class="space-y-5">
    <div class="page-header">
      <div><h2 class="page-title">Ingresos & Egresos</h2><p class="page-sub">Control financiero del establecimiento</p></div>
      <div class="flex gap-3">
        <select v-model="filtroTipo" class="input w-32">
          <option value="">Todos</option><option>Ingreso</option><option>Egreso</option>
        </select>
        <input v-model="filtroDesde" type="date" class="input w-40" />
        <input v-model="filtroHasta" type="date" class="input w-40" />
        <button @click="openModal()" class="btn-primary"><PlusIcon class="w-4 h-4" /> Registrar</button>
      </div>
    </div>

    <div class="grid grid-cols-4 gap-4">
      <div class="card py-3 text-center"><p class="text-xl font-extrabold text-emerald-600">S/ {{ totalIngresos.toLocaleString() }}</p><p class="text-xs text-gray-400 mt-0.5">Total Ingresos</p></div>
      <div class="card py-3 text-center"><p class="text-xl font-extrabold text-red-500">S/ {{ totalEgresos.toLocaleString()  }}</p><p class="text-xs text-gray-400 mt-0.5">Total Egresos</p></div>
      <div class="card py-3 text-center"><p class="text-xl font-extrabold text-blue-600">S/ {{ saldo.toLocaleString() }}</p><p class="text-xs text-gray-400 mt-0.5">Saldo Neto</p></div>
      <div class="card py-3 text-center"><p class="text-xl font-extrabold text-purple-500">{{ items.length }}</p><p class="text-xs text-gray-400 mt-0.5">Movimientos</p></div>
    </div>

    <div class="card p-0 overflow-hidden">
      <div v-if="loading" class="py-16 text-center text-sm text-gray-400">Cargando…</div>
      <BaseEmpty v-else-if="!filtered.length" icon="💰" message="Sin movimientos registrados" />
      <table v-else class="table-auto w-full">
        <thead><tr><th>Tipo</th><th>Concepto</th><th>Categoría</th><th>Monto</th><th>Fecha</th><th>Comprobante</th><th></th></tr></thead>
        <tbody>
          <tr v-for="m in filtered" :key="m.id_movimiento" class="hover:bg-gray-50/50">
            <td>
              <span :class="m.tipo==='Ingreso'?'badge-green':'badge-red'" class="badge">{{ m.tipo }}</span>
            </td>
            <td class="font-medium text-gray-900 max-w-xs truncate">{{ m.concepto }}</td>
            <td class="text-xs text-gray-400">{{ m.categoria }}</td>
            <td :class="m.tipo==='Ingreso'?'text-emerald-600':'text-red-500'" class="font-semibold">
              {{ m.tipo==='Ingreso'?'+':'-' }} S/ {{ Number(m.monto).toLocaleString() }}
            </td>
            <td class="text-xs text-gray-400">{{ m.fecha }}</td>
            <td class="text-xs text-gray-400 font-mono">{{ m.comprobante || '—' }}</td>
            <td>
              <div class="flex gap-1.5">
                <button @click="openModal(m)" class="btn-ghost btn-sm"><PencilIcon class="w-3.5 h-3.5" /></button>
                <button @click="eliminar(m.id_movimiento)" class="btn-danger btn-sm"><TrashIcon class="w-3.5 h-3.5" /></button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <BaseModal v-model="showModal" :title="editing?'Editar Movimiento':'Registrar Movimiento'">
      <div class="grid grid-cols-2 gap-4">
        <FormField label="Tipo" v-model="form.tipo" type="select" :options="['Ingreso','Egreso']" />
        <FormField label="Categoría" v-model="form.id_categoria" type="select"
          :options="categorias.filter(c=>!form.tipo||c.tipo===form.tipo).map(c=>({value:c.id_categoria,label:c.nombre}))" placeholder="Seleccionar" />
        <FormField label="Concepto" v-model="form.concepto" :full="true" />
        <FormField label="Monto (S/)" v-model="form.monto" type="number" />
        <FormField label="Fecha" v-model="form.fecha" type="date" />
        <FormField label="N° Comprobante" v-model="form.comprobante" />
        <FormField label="Observaciones" v-model="form.observaciones" type="textarea" :full="true" />
      </div>
      <div class="flex justify-end gap-3 mt-5 pt-4 border-t border-gray-100">
        <button @click="showModal=false" class="btn-ghost">Cancelar</button>
        <button @click="save" class="btn-primary" :disabled="saving">{{ saving?'Guardando…':(editing?'Actualizar':'Registrar') }}</button>
      </div>
    </BaseModal>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useToast } from 'vue-toastification'
import { finanzasService } from '@/services/index'
import BaseModal from '@/components/ui/BaseModal.vue'
import BaseEmpty from '@/components/ui/BaseEmpty.vue'
import FormField from '@/components/ui/FormField.vue'
import { PlusIcon, PencilIcon, TrashIcon } from '@heroicons/vue/24/outline'
import dayjs from 'dayjs'

const toast = useToast()
const items      = ref([])
const categorias = ref([])
const loading  = ref(true)
const saving   = ref(false)
const showModal= ref(false)
const editing  = ref(null)
const filtroTipo  = ref('')
const filtroDesde = ref('')
const filtroHasta = ref('')

const emptyForm = () => ({ tipo:'Ingreso', id_categoria:'', concepto:'', monto:'', fecha: dayjs().format('YYYY-MM-DD'), comprobante:'', observaciones:'' })
const form = ref(emptyForm())

const filtered = computed(() => items.value.filter(m => {
  if (filtroTipo.value  && m.tipo  !== filtroTipo.value)               return false
  if (filtroDesde.value && m.fecha <  filtroDesde.value)               return false
  if (filtroHasta.value && m.fecha >  filtroHasta.value)               return false
  return true
}))

const totalIngresos = computed(() => filtered.value.filter(m=>m.tipo==='Ingreso').reduce((s,m)=>s+Number(m.monto),0))
const totalEgresos  = computed(() => filtered.value.filter(m=>m.tipo==='Egreso').reduce((s,m)=>s+Number(m.monto),0))
const saldo         = computed(() => totalIngresos.value - totalEgresos.value)

function openModal(m = null) {
  editing.value   = m?.id_movimiento || null
  form.value      = m ? { ...m } : emptyForm()
  showModal.value = true
}

async function save() {
  saving.value = true
  try {
    if (editing.value) { await finanzasService.update(editing.value, form.value); toast.success('Actualizado') }
    else               { await finanzasService.create(form.value); toast.success('Movimiento registrado') }
    showModal.value = false; await load()
  } catch (e) { toast.error(e.response?.data?.message || 'Error') }
  finally { saving.value = false }
}

async function eliminar(id) {
  if (!confirm('¿Eliminar este movimiento?')) return
  try { await finanzasService.remove(id); toast.success('Eliminado'); await load() }
  catch { toast.error('Error al eliminar') }
}

async function load() {
  loading.value = true
  try {
    const [rm, rc] = await Promise.all([finanzasService.getAll(), finanzasService.getCategorias()])
    items.value      = rm.data.data
    categorias.value = rc.data.data
  } catch {
    items.value = [
      { id_movimiento:1, tipo:'Ingreso', concepto:'Mensualidad Rosa Villanueva', categoria:'Pago de Residentes', monto:1800, fecha:'2026-04-04' },
      { id_movimiento:2, tipo:'Egreso',  concepto:'Sueldos Planilla Abril',      categoria:'Sueldos',            monto:3200, fecha:'2026-04-01' },
      { id_movimiento:3, tipo:'Egreso',  concepto:'Compra alimentos',            categoria:'Alimentación',       monto:480,  fecha:'2026-04-07' },
    ]
    categorias.value = [{ id_categoria:1, tipo:'Ingreso', nombre:'Pago de Residentes' },{ id_categoria:3, tipo:'Egreso', nombre:'Sueldos y Honorarios' }]
  } finally { loading.value = false }
}
onMounted(load)
</script>
