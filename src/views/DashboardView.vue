<template>
  <div class="space-y-6">

    <!-- Alert -->
    <div v-if="data?.pendientes?.total_pendientes > 0"
      class="flex items-center gap-3 bg-amber-50 border border-amber-200 text-amber-800 rounded-xl px-4 py-3 text-sm">
      <span class="text-base">⚠</span>
      <span><b>{{ data.pendientes.total_pendientes }} factura(s) pendiente(s)</b> por
        S/ {{ Number(data.pendientes.monto_pendiente || 0).toLocaleString() }} — revisar antes del cierre de mes.</span>
    </div>

    <!-- Stats grid -->
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <StatCard label="Pacientes Activos"   :value="data?.ocupacion?.activos ?? '—'"         sub="residentes hoy"           icon-bg="bg-blue-50"   icon-color="text-blue-500"    :icon="UserGroupIcon" />
      <StatCard label="Personal Activo"     :value="staffCount"                               sub="trabajadores"             icon-bg="bg-purple-50" icon-color="text-purple-500"  :icon="UsersIcon" />
      <StatCard label="Turnos Hoy"          :value="data?.turnosHoy?.length ?? '—'"           sub="asignados"                icon-bg="bg-teal-50"   icon-color="text-teal-500"    :icon="CalendarIcon" />
      <StatCard label="Ingresos del Mes"    :value="'S/ ' + (data?.finanzasMes?.ingresos_mes ?? 0).toLocaleString()" sub="cobrado este mes" icon-bg="bg-emerald-50" icon-color="text-emerald-500" :icon="BanknotesIcon" :trend="12" />
      <StatCard label="Facturas Pendientes" :value="data?.pendientes?.total_pendientes ?? 0"  sub="por cobrar"               icon-bg="bg-red-50"    icon-color="text-red-400"     :icon="DocumentTextIcon" />
      <StatCard label="Egresos del Mes"     :value="'S/ ' + (data?.finanzasMes?.egresos_mes ?? 0).toLocaleString()" sub="gastado este mes" icon-bg="bg-orange-50"  icon-color="text-orange-500" :icon="ArrowTrendingDownIcon" />
      <StatCard label="Ocupación"           :value="ocupacionPct + '%'"                       sub="de capacidad"             icon-bg="bg-indigo-50" icon-color="text-indigo-500"  :icon="ChartBarIcon" />
      <StatCard label="Saldo Neto"          :value="'S/ ' + (data?.finanzasMes?.saldo_mes ?? 0).toLocaleString()" sub="balance del mes"  icon-bg="bg-gray-50"    icon-color="text-gray-500"    :icon="BanknotesIcon" />
    </div>

    <!-- Charts row -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-5">

      <!-- Área financiera -->
      <div class="card lg:col-span-2">
        <div class="flex items-center justify-between mb-4">
          <div>
            <p class="card-title">Flujo Financiero</p>
            <p class="text-xs text-gray-400 mt-0.5">Ingresos vs egresos — últimos 6 meses</p>
          </div>
        </div>
        <div class="h-52">
          <canvas ref="chartRef" />
        </div>
        <div class="flex gap-4 mt-3">
          <div class="flex items-center gap-1.5 text-xs text-gray-500">
            <span class="w-3 h-0.5 bg-emerald-500 rounded inline-block" />Ingresos
          </div>
          <div class="flex items-center gap-1.5 text-xs text-gray-500">
            <span class="w-3 h-0.5 bg-red-400 rounded inline-block" />Egresos
          </div>
        </div>
      </div>

      <!-- Ocupación donut -->
      <div class="card flex flex-col">
        <p class="card-title mb-4">Ocupación por dependencia</p>
        <div class="h-40 flex items-center justify-center">
          <canvas ref="donutRef" />
        </div>
        <div class="mt-3 space-y-2">
          <div v-for="(item, i) in donutData" :key="i" class="flex items-center justify-between text-xs">
            <div class="flex items-center gap-2">
              <span class="w-2 h-2 rounded-full inline-block" :style="{ background: donutColors[i] }" />
              <span class="text-gray-600">{{ item.name }}</span>
            </div>
            <span class="font-semibold text-gray-900">{{ item.value }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Turnos hoy + Pagos mes -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-5">

      <!-- Turnos hoy -->
      <div class="card">
        <div class="flex items-center justify-between mb-4">
          <p class="card-title">Turnos de hoy</p>
          <RouterLink to="/turnos" class="text-xs text-brand-500 font-medium hover:underline">Ver todos →</RouterLink>
        </div>
        <div v-if="loading" class="py-8 text-center text-sm text-gray-400">Cargando…</div>
        <div v-else-if="!data?.turnosHoy?.length" class="py-8 text-center text-sm text-gray-400">Sin turnos registrados hoy</div>
        <div v-else class="divide-y divide-gray-50">
          <div v-for="t in data.turnosHoy" :key="t.id_turno" class="flex items-center gap-3 py-3">
            <div class="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
              :style="{ background: avatarColor(t.personal) }">
              {{ initials(t.personal) }}
            </div>
            <div class="flex-1 min-w-0">
              <p class="text-sm font-medium text-gray-900 truncate">{{ t.personal }}</p>
              <p class="text-xs text-gray-400">{{ t.cargo }}</p>
            </div>
            <span :class="turnoClass(t.tipo_turno)" class="badge">{{ t.tipo_turno }}</span>
            <div class="text-right">
              <p class="text-xs font-semibold text-gray-700">{{ t.hora_inicio }} – {{ t.hora_fin }}</p>
              <span :class="estadoClass(t.estado)" class="badge text-[10px]">{{ t.estado }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Actividad reciente -->
      <div class="card">
        <p class="card-title mb-4">Actividad reciente</p>
        <div class="space-y-4">
          <div v-for="(a, i) in activity" :key="i" class="flex gap-3">
            <div class="w-2 h-2 rounded-full mt-1.5 flex-shrink-0" :style="{ background: a.color }" />
            <div>
              <p class="text-sm text-gray-700">{{ a.text }}</p>
              <p class="text-xs text-gray-400 mt-0.5">{{ a.time }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>

  </div>
</template>

<script setup>
import { ref, computed, onMounted, nextTick } from 'vue'
import { RouterLink } from 'vue-router'
import { dashboardService } from '@/services/index'
import StatCard from '@/components/ui/StatCard.vue'
import {
  UserGroupIcon, UsersIcon, CalendarDaysIcon as CalendarIcon,
  BanknotesIcon, DocumentTextIcon, ArrowTrendingDownIcon, ChartBarIcon,
} from '@heroicons/vue/24/outline'

const data    = ref(null)
const loading = ref(true)
const chartRef = ref(null)
const donutRef = ref(null)

const COLORS = ['#e94560','#8b5cf6','#06d6a0']
const donutColors = COLORS

const donutData = computed(() => {
  const o = data.value?.ocupacion
  if (!o) return []
  return [
    { name: 'Dependiente',     value: o.dependientes     || 0 },
    { name: 'Semidependiente', value: o.semidependientes || 0 },
    { name: 'Independiente',   value: o.independientes   || 0 },
  ]
})

const ocupacionPct = computed(() => {
  const o = data.value?.ocupacion
  if (!o || !o.activos) return 0
  return Math.round((o.activos / 5) * 100)   // capacidad = 5 camas
})

const staffCount = computed(() => {
  return data.value?.personalPorCargo?.reduce((s, c) => s + c.cantidad, 0) ?? '—'
})

const activity = [
  { color:'#06d6a0', text:'Pago registrado: Rosa Villanueva S/1,800',    time:'Hace 2h' },
  { color:'#8b5cf6', text:'Turno asignado: Ángel Torres — Tarde mañana', time:'Hace 4h' },
  { color:'#e94560', text:'Factura vencida: Elena Quispe — Abril',       time:'Ayer' },
  { color:'#00b4d8', text:'Paciente actualizada: Carmen López',          time:'Hace 2 días' },
]

const avatarColors = ['#e94560','#8b5cf6','#06d6a0','#00b4d8','#f59e0b','#ef4444']
const avatarColor  = name => avatarColors[name?.charCodeAt(0) % avatarColors.length]
const initials     = name => (name || '?').split(' ').map(x => x[0]).join('').slice(0, 2).toUpperCase()

const turnoClass = t =>
  t === 'Mañana' ? 'badge-amber' : t === 'Tarde' ? 'badge-purple' : 'badge-blue'
const estadoClass = e =>
  e === 'Completado' ? 'badge-green' : e === 'Cancelado' ? 'badge-red' : 'badge-teal'

async function loadCharts(historial) {
  const { Chart, registerables } = await import('chart.js')
  Chart.register(...registerables)

  const labels = (historial || []).slice(0, 6).reverse().map(h => {
    const meses = ['','Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic']
    return meses[h.mes]
  })
  const ingresos = (historial || []).slice(0, 6).reverse().map(h => h.total_ingresos || 0)
  const egresos  = (historial || []).slice(0, 6).reverse().map(h => h.total_egresos  || 0)

  if (chartRef.value) {
    new Chart(chartRef.value, {
      type: 'line',
      data: {
        labels,
        datasets: [
          { label:'Ingresos', data: ingresos, borderColor:'#06d6a0', backgroundColor:'rgba(6,214,160,.08)', tension:.4, fill:true, pointRadius:3 },
          { label:'Egresos',  data: egresos,  borderColor:'#e94560', backgroundColor:'rgba(233,69,96,.08)',  tension:.4, fill:true, pointRadius:3 },
        ],
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { display: false }, tooltip: { callbacks: { label: ctx => ` S/ ${ctx.parsed.y.toLocaleString()}` } } },
        scales: {
          x: { grid: { display: false }, ticks: { font: { size: 11 } } },
          y: { grid: { color:'#f3f4f6' }, ticks: { font: { size: 10 }, callback: v => `S/${v/1000}k` } },
        },
      },
    })
  }

  const dd = donutData.value
  if (donutRef.value && dd.length) {
    new Chart(donutRef.value, {
      type: 'doughnut',
      data: {
        labels: dd.map(d => d.name),
        datasets: [{ data: dd.map(d => d.value), backgroundColor: COLORS, borderWidth: 2, borderColor:'#fff' }],
      },
      options: {
        responsive: true, maintainAspectRatio: false, cutout:'65%',
        plugins: { legend: { display: false } },
      },
    })
  }
}

onMounted(async () => {
  try {
    const res = await dashboardService.get()
    data.value = res.data.data
  } catch {
    // datos de demo si el backend no está corriendo
    data.value = {
      ocupacion:       { activos:4, dependientes:2, semidependientes:2, independientes:1 },
      turnosHoy:       [
        { personal:'Lucía Paredes', cargo:'Enfermera', tipo_turno:'Mañana', hora_inicio:'07:00', hora_fin:'15:00', estado:'Programado' },
        { personal:'Jorge Mamani',  cargo:'Cuidador',  tipo_turno:'Tarde',  hora_inicio:'15:00', hora_fin:'23:00', estado:'Programado' },
      ],
      finanzasMes:     { ingresos_mes:6100, egresos_mes:4000, saldo_mes:2100 },
      pendientes:      { total_pendientes:2, monto_pendiente:3600 },
      personalPorCargo:[{ cargo:'Cuidadores', cantidad:3 },{ cargo:'Enfermería', cantidad:1 }],
      historialFinanciero:[
        { mes:11, total_ingresos:5200, total_egresos:4100 }, { mes:12, total_ingresos:7400, total_egresos:4800 },
        { mes:1,  total_ingresos:6100, total_egresos:4300 }, { mes:2,  total_ingresos:6800, total_egresos:4600 },
        { mes:3,  total_ingresos:7200, total_egresos:5100 }, { mes:4,  total_ingresos:8100, total_egresos:4800 },
      ],
    }
  } finally {
    loading.value = false
    await nextTick()
    loadCharts(data.value?.historialFinanciero)
  }
})
</script>
