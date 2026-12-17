<template>
  <BaseModal :show="show" size="lg" @close="emit('close')">
    <template #title>Observaciones</template>

    <template #body>
      <div class="card shadow-sm border-0 modal-observacion-card">
        <div class="card-header bg-white border-bottom p-0">
          <ul class="nav nav-tabs card-header-tabs m-0" id="observacionesRescicionTabs" role="tablist">
            <li class="nav-item" role="presentation">
              <button class="nav-link fw-bold px-4 py-3" :class="{ active: activeTab === 'repactado' }"
                id="repactado-tab" type="button" role="tab" aria-controls="repactado"
                :aria-selected="activeTab === 'repactado'" @click="activeTab = 'repactado'">
                <i class="bi bi-file-earmark-text me-2"></i>
                Repactado
              </button>
            </li>
            <li class="nav-item" role="presentation">
              <button class="nav-link fw-bold px-4 py-3" :class="{ active: activeTab === 'rescicion' }"
                id="rescicion-tab" type="button" role="tab" aria-controls="rescicion"
                :aria-selected="activeTab === 'rescicion'" @click="activeTab = 'rescicion'">
                <i class="bi bi-file-earmark-x me-2"></i>
                Rescisión
              </button>
            </li>
          </ul>
        </div>

        <div class="card-body">
          <div class="tab-content">
            <div class="tab-pane fade" :class="{ 'show active': activeTab === 'repactado' }" id="repactado"
              role="tabpanel" aria-labelledby="repactado-tab">
              <div v-if="repactadosFiltrados.length === 0" class="text-center text-muted py-5">
                <i class="bi bi-file-earmark-text fs-1 d-block mb-3"></i>
                <div class="fw-semibold">Repactado</div>
                <small>Sin observaciones.</small>
              </div>
              <div v-else class="proceso_reserva_tabla_contenedor_obserbaciones">
                <table class="table table-striped table-hover proceso_reserva_table">
                  <thead class="text-center">
                    <tr>
                      <th>Fecha de Carga</th>
                      <th>Estado</th>
                      <th>Observación</th>
                      <th>Cargado Por</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="item in repactadosFiltrados" :key="item.id">
                      <td>{{ formatDate(item.fechaCarga) || '—' }}</td>
                      <td>{{ item.estado || '—' }}</td>
                      <td class="w-50">{{ item.observacion || '—' }}</td>
                      <td>{{ item.cargadoPor || '—' }}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div class="tab-pane fade" :class="{ 'show active': activeTab === 'rescicion' }" id="rescicion"
              role="tabpanel" aria-labelledby="rescicion-tab">
              <div v-if="rescisionesFiltradas.length === 0" class="text-center text-muted py-5">
                <i class="bi bi-file-earmark-x fs-1 d-block mb-3"></i>
                <div class="fw-semibold">Rescisión</div>
                <small>Sin observaciones.</small>
              </div>
              <div v-else class="proceso_reserva_tabla_contenedor_obserbaciones">
                <table class="table table-striped table-hover proceso_reserva_table">
                  <thead class="text-center">
                    <tr>
                      <th>Fecha de Carga</th>
                      <th>Estado</th>
                      <th>Observación</th>
                      <th>Cargado Por</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="item in rescisionesFiltradas" :key="item.id">
                      <td>{{ formatDate(item.fechaCarga) || '—' }}</td>
                      <td>{{ item.estado || '—' }}</td>
                      <td class="w-50">{{ item.observacion || '—' }}</td>
                      <td>{{ item.cargadoPor || '—' }}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </template>

    <template #footer>
      <button type="button" class="btn btn-secondary btn-sm" @click="emit('close')">Cerrar</button>
    </template>
  </BaseModal>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import BaseModal from '@/components/base/BaseModal.vue'
import { useDateFormatter } from '@/composables/useDateFormatter'
import { useToast } from '@/composables/useToast'
import { getObservacionesRescicion } from '@/Services/api/Contrato/Rescicion.js'

const props = defineProps({
  show: {
    type: Boolean,
    default: false,
  },
  id: {
    type: [Number, String],
    default: null,
  },
  origen: {
    type: String,
    default: 'rescicion',
    validator: (valor) => ['rescicion', 'repactado'].includes(valor),
  },
})

const emit = defineEmits(['close'])

const { formatDate } = useDateFormatter()
const { showError } = useToast()

const activeTab = ref('rescicion')
const rescisiones = ref([])
const repactados = ref([])

/**
 * Conserva solo las filas útiles que tienen observaciones sin texto vacío.
 */
const tieneObservacion = (item) => typeof item?.observacion === 'string'
  && item.observacion.trim() !== ''
const rescisionesFiltradas = computed(() => rescisiones.value.filter(tieneObservacion))
const repactadosFiltrados = computed(() => repactados.value.filter(tieneObservacion))

/**
 * Consulta la API las observaciones de rescisión y repactado del período
 * de la fila seleccionada.
 */
const cargarObservaciones = async () => {
  if (!props.id) {
    rescisiones.value = []
    repactados.value = []
    return
  }

  try {
    const { data } = await getObservacionesRescicion(props.id, props.origen)
    rescisiones.value = data?.data?.rescisiones ?? []
    repactados.value = data?.data?.repactados ?? []
  } catch (error) {
    rescisiones.value = []
    repactados.value = []
    showError('Error al obtener las observaciones.')
    console.error('Error al obtener las observaciones:', error)
  }
}

// Al abrir se muestran las observaciones de la fila; al cerrar se limpian.
watch(
  () => props.show,
  (isShown) => {
    if (isShown) {
      activeTab.value = props.origen === 'repactado' ? 'repactado' : 'rescicion'
      cargarObservaciones()
    } else {
      rescisiones.value = []
      repactados.value = []
    }
  },
  { immediate: true }
)
</script>
