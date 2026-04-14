<!-- FacturacionView.vue -->
<template>
  <div class="space-y-5">
    <div class="page-header">
      <div><h2 class="page-title">Facturación</h2><p class="page-sub">Registro y control de pagos de residentes</p></div>
      <div class="flex gap-3">
        <select v-model="filtroEstado" class="input w-36">
          <option value="">Todos</option>
          <option>Pendiente</option><option>Pagado</option><option>Vencido</option><option>Anulado</option>
        </select>
        <button @click="openModal()" class="btn-primary"><PlusIcon class="w-4 h-4" /> Nueva Factura</button>
      </div>
    </div>

    <div class="grid grid-cols-4 gap-4">
      <div v-for="k in kpis" :key="k.l" class="card py-3 text-center">
        <p class="text-xl font-extrabold" :class="k.c">{{ k.v }}</p>
        <p class="text-xs text-gray-400 mt-0.5">{{ k.l }}</p>
      </div>
    </div>

    <div class="card p-0 overflow-hidden">
      <div v-if="loading" class="py-16 text-center text-sm text-gray-400">Cargando…</div>
      <BaseEmpty v-else-if="!filtered.length" icon="🧾" message="No hay facturas" />
      <table v-else class="table-auto w-full">
        <thead><tr><th>Paciente</th><th>Período</th><th>Monto</th><th>Vencimiento</th><th>Estado</th><th></th></tr></thead>
        <tbody>
          <tr v-for="f in filtered" :key="f.id_factura" class="hover:bg-gray-50/50">
            <td class="font-medium text-gray-900">{{ f.paciente }}</td>
            <td class="text-xs text-gray-500">{{ f.periodo_mes }}/{{ f.periodo_anio }}</td>
            <td class="font-semibold text-gray-900">S/ {{ Number(f.monto_total).toLocaleString() }}</td>
            <td class="text-xs text-gray-400">{{ f.fecha_vencimiento }}</td>
            <td><span :class="estClass(f.estado_pago)" class="badge">{{ f.estado_pago }}</span></td>
            <td>
              <button v-if="f.estado_pago !== 'Pagado'" @click="registrarPago(f)"
                class="btn-primary btn-sm">💳 Cobrar</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <BaseModal v-model="showModal" title="Nueva Factura">
      <div class="grid grid-cols-2 gap-4">
        <FormField label="Paciente" v-model="form.id_paciente" type="select"
          :options="pacientes.map(p=>({value:p.id_paciente,label:`${p.nombres} ${p.apellidos}`}))" placeholder="Seleccionar" />
        <FormField label="Concepto" v-model="form.concepto" type="select"
          :options="conceptos.map(c=>({value:c.id_concepto,label:c.nombre}))" placeholder="Seleccionar" />
        <FormField label="Mes"    v-model="form.periodo_mes"  type="number" />
        <FormField label="Año"    v-model="form.periodo_anio" type="number" />
        <FormField label="Monto (S/)" v-model="form.monto" type="number" />
        <FormField label="Vencimiento" v-model="form.fecha_vencimiento" type="date" />
      </div>
      <div class="flex justify-end gap-3 mt-5 pt-4 border-t border-gray-100">
        <button @click="showModal=false" class="btn-ghost">Cancelar</button>
        <button @click="save" class="btn-primary" :disabled="saving">{{ saving?'Guardando…':'Crear Factura' }}</button>
      </div>
    </BaseModal>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useToast } from 'vue-toastification'
import { facturacionService, pacientesService } from '@/services/index'
import BaseModal from '@/components/ui/BaseModal.vue'
import BaseEmpty from '@/components/ui/BaseEmpty.vue'
import FormField from '@/components/ui/FormField.vue'
import { PlusIcon } from '@heroicons/vue/24/outline'
import dayjs from 'dayjs'

const toast = useToast()
const items    = ref([])
const pacientes= ref([])
const conceptos= ref([])
const loading  = ref(true)
const saving   = ref(false)
const showModal= ref(false)
const filtroEstado = ref('')

const form = ref({ id_paciente:'', concepto:'', periodo_mes: dayjs().month()+1, periodo_anio: dayjs().year(), monto:'', fecha_vencimiento:'' })

const filtered = computed(() => items.value.filter(f => !filtroEstado.value || f.estado_pago === filtroEstado.value))

const totalFacturado = computed(() => items.value.reduce((s,f) => s + Number(f.monto_total||0), 0))
const totalPagado    = computed(() => items.value.filter(f=>f.estado_pago==='Pagado').reduce((s,f)=>s+Number(f.monto_total||0),0))

const kpis = computed(() => [
  { l:'Total Facturado', v:`S/ ${totalFacturado.value.toLocaleString()}`, c:'text-blue-600' },
  { l:'Cobrado',         v:`S/ ${totalPagado.value.toLocaleString()}`,    c:'text-emerald-600' },
  { l:'Pendiente',       v:`S/ ${(totalFacturado.value-totalPagado.value).toLocaleString()}`, c:'text-red-500' },
  { l:'Facturas Vencidas', v: items.value.filter(f=>f.estado_pago==='Vencido').length, c:'text-amber-600' },
])

const estClass = e => e==='Pagado'?'badge-green':e==='Vencido'?'badge-red':e==='Anulado'?'badge-gray':'badge-amber'

async function registrarPago(f) {
  if (!confirm(`¿Registrar pago de S/ ${f.monto_total} para ${f.paciente}?`)) return
  try {
    await facturacionService.registrarPago(f.id_factura, { estado_pago:'Pagado', fecha_pago: dayjs().format('YYYY-MM-DD') })
    toast.success('Pago registrado'); await load()
  } catch { toast.error('Error al registrar pago') }
}

async function save() {
  saving.value = true
  try {
    await facturacionService.create({ ...form.value, items:[{ id_concepto: form.value.concepto, cantidad:1, precio_unitario: form.value.monto }] })
    toast.success('Factura creada'); showModal.value = false; await load()
  } catch (e) { toast.error(e.response?.data?.message || 'Error') }
  finally { saving.value = false }
}

function openModal() { showModal.value = true }

async function load() {
  loading.value = true
  try {
    const [rf, rp, rc] = await Promise.all([facturacionService.getAll(), pacientesService.getAll(), facturacionService.getConceptos()])
    items.value    = rf.data.data
    pacientes.value= rp.data.data
    conceptos.value= rc.data.data
  } catch {
    items.value = [
      { id_factura:1, paciente:'Rosa Villanueva',   periodo_mes:4, periodo_anio:2026, monto_total:1800, estado_pago:'Pagado',   fecha_vencimiento:'2026-04-05' },
      { id_factura:2, paciente:'Manuel Rodríguez',  periodo_mes:4, periodo_anio:2026, monto_total:2500, estado_pago:'Pendiente',fecha_vencimiento:'2026-04-05' },
      { id_factura:3, paciente:'Elena Quispe',       periodo_mes:4, periodo_anio:2026, monto_total:1800, estado_pago:'Vencido',  fecha_vencimiento:'2026-04-05' },
    ]
    pacientes.value = []; conceptos.value = []
  } finally { loading.value = false }
}
onMounted(load)
</script>
