<!-- MarketingView.vue -->
<template>
  <div class="space-y-5">
    <div class="page-header">
      <div><h2 class="page-title">Marketing & Contactos</h2><p class="page-sub">Gestión de interesados y presencia digital</p></div>
      <button @click="showModal=true" class="btn-primary"><PlusIcon class="w-4 h-4" /> Nuevo Contacto</button>
    </div>
    <div class="grid grid-cols-2 gap-5">
      <!-- Contactos -->
      <div class="card p-0 overflow-hidden">
        <div class="px-5 pt-4 pb-3 border-b border-gray-100">
          <p class="card-title">Contactos Interesados</p>
        </div>
        <div v-if="loading" class="py-10 text-center text-sm text-gray-400">Cargando…</div>
        <BaseEmpty v-else-if="!contactos.length" icon="📣" message="Sin contactos registrados" />
        <table v-else class="table-auto w-full">
          <thead><tr><th>Nombre</th><th>Teléfono</th><th>Canal</th><th>Estado</th></tr></thead>
          <tbody>
            <tr v-for="c in contactos" :key="c.id_contacto" class="hover:bg-gray-50/50">
              <td class="font-medium text-gray-900">{{ c.nombres }} {{ c.apellidos }}</td>
              <td class="text-xs text-gray-400 font-mono">{{ c.telefono }}</td>
              <td><span class="badge-blue badge">{{ c.canal_origen }}</span></td>
              <td><span :class="cEstClass(c.estado)" class="badge">{{ c.estado }}</span></td>
            </tr>
          </tbody>
        </table>
      </div>
      <!-- Info institucional -->
      <div class="card">
        <p class="card-title mb-4">Información Institucional</p>
        <div class="space-y-3">
          <div v-for="info in institucional" :key="info.clave" class="flex items-start justify-between gap-4 py-2.5 border-b border-gray-50 last:border-0">
            <div class="flex-grow">
              <p class="text-xs font-semibold text-gray-400 uppercase">{{ info.clave.replace('_', ' ') }}</p>
              
              <div v-if="editingField === info.clave" class="flex gap-2 mt-1">
                <input 
                  v-model="info.valor" 
                  class="text-sm border rounded px-2 py-1 w-full focus:outline-none focus:ring-1 focus:ring-blue-500"
                  @keyup.enter="updateInfo(info)"
                />
                <button @click="updateInfo(info)" class="text-green-600 text-xs font-bold">OK</button>
              </div>

              <p v-else class="text-sm text-gray-900 mt-0.5">{{ info.valor }}</p>
            </div>

            <button 
              @click="editingField = info.clave" 
              v-if="editingField !== info.clave"
              class="btn-ghost btn-sm flex-shrink-0"
            >
              <PencilIcon class="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
    <BaseModal v-model="showModal" title="Registrar Contacto">
      <div class="grid grid-cols-2 gap-4">
        <FormField label="Nombres"     v-model="form.nombres" />
        <FormField label="Teléfono"    v-model="form.telefono" type="tel" />
        <FormField label="Correo"      v-model="form.correo" type="email" />
        <FormField label="Canal"       v-model="form.canal_origen" type="select"
          :options="['Facebook','Referido','Visita directa','Web','Otro']" />
        <FormField label="Interés"     v-model="form.interes" type="textarea" :full="true" />
      </div>
      <div class="flex justify-end gap-3 mt-5 pt-4 border-t border-gray-100">
        <button @click="showModal=false" class="btn-ghost">Cancelar</button>
        <button @click="save" class="btn-primary" :disabled="saving">{{ saving?'Guardando…':'Guardar' }}</button>
      </div>
    </BaseModal>
  </div>
</template>
<script setup>
import { ref, onMounted } from 'vue'
import { useToast } from 'vue-toastification'
import { marketingService } from '@/services/index'
import BaseModal from '@/components/ui/BaseModal.vue'
import BaseEmpty from '@/components/ui/BaseEmpty.vue'
import FormField from '@/components/ui/FormField.vue'
import { PlusIcon, PencilIcon } from '@heroicons/vue/24/outline'

const toast = useToast()
const contactos    = ref([])
const institucional= ref([])
const loading  = ref(true)
const saving   = ref(false)
const showModal= ref(false)
const form = ref({ nombres:'', telefono:'', correo:'', canal_origen:'', interes:'' })

const editingField = ref(null) // Guardará la clave del campo que se edita (ej: 'telefono')

async function updateInfo(info) {
  try {
    // LLAMADA AL BACKEND: Enviamos la clave y el nuevo valor
    // Pasamos el objeto entero o solo el valor según espere tu API
    await marketingService.updateInstitucional(info.clave, { valor: info.valor });
    
    toast.success('Información Actualizada');
    editingField.value = null; // Cerramos el modo edición
  } catch (e) {
    console.error(e);
    toast.error(e.response?.data?.message || 'Error al conectar con el servidor');
  }
}



const cEstClass = e => e==='Convertido'?'badge-green':e==='Descartado'?'badge-gray':e==='En seguimiento'?'badge-amber':'badge-teal'

async function save() {
  saving.value = true
  try { await marketingService.createContacto(form.value); toast.success('Contacto registrado'); showModal.value=false; await load() }
  catch (e) { toast.error(e.response?.data?.message || 'Error') }
  finally { saving.value = false }
}

async function load() {
  loading.value = true
  try {
    const [rc, ri] = await Promise.all([marketingService.getContactos(), marketingService.getInstitucional()])
    contactos.value     = rc.data.data
    institucional.value = ri.data.data
  } catch {
    contactos.value = [
      { id_contacto:1, nombres:'Ana', apellidos:'Gutiérrez', telefono:'987001122', canal_origen:'Facebook', estado:'Nuevo' },
      { id_contacto:2, nombres:'Pedro', apellidos:'Sánchez', telefono:'976223344', canal_origen:'Referido', estado:'En seguimiento' },
    ]
    institucional.value = [
      { clave:'nombre_institucion', valor:'Casa Hogar San Miguel' },
      { clave:'telefono', valor:'(01) 000-0000' },
      { clave:'correo',   valor:'contacto@casahogar.pe' },
      { clave:'direccion',valor:'Distrito de San Miguel, Lima' },
    ]
  } finally { loading.value = false }
}
onMounted(load)
</script>
