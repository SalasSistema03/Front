<template>
  <BaseModal :show="show" size="lg" @close="emit('close')">
    <template #title>Observaciones</template>

    <template #body>
      <div class="card shadow-sm border-0 modal-observacion-card">
        <div class="card-header bg-white border-bottom p-0">
          <ul class="nav nav-tabs card-header-tabs m-0" id="observacionesRescicionTabs" role="tablist">
            <li class="nav-item" role="presentation">
              <button class="nav-link fw-bold px-3 py-3" :class="{ active: activeTab === 'reserva' }"
                id="reserva-tab" type="button" role="tab" aria-controls="reserva"
                :aria-selected="activeTab === 'reserva'" @click="activeTab = 'reserva'">
                <i class="bi bi-file-earmark-check me-2"></i>
                Reserva
              </button>
            </li>
            <li class="nav-item" role="presentation">
              <button class="nav-link fw-bold px-3 py-3" :class="{ active: activeTab === 'contrato' }"
                id="contrato-tab" type="button" role="tab" aria-controls="contrato"
                :aria-selected="activeTab === 'contrato'" @click="activeTab = 'contrato'">
                <i class="bi bi-file-earmark-plus me-2"></i>
                Contratos Nuevos
              </button>
            </li>
            <li class="nav-item" role="presentation">
              <button class="nav-link fw-bold px-3 py-3" :class="{ active: activeTab === 'inventario' }"
                id="inventario-tab" type="button" role="tab" aria-controls="inventario"
                :aria-selected="activeTab === 'inventario'" @click="activeTab = 'inventario'">
                <i class="bi bi-tools me-2"></i>
                Inventario
              </button>
            </li>
            <li class="nav-item" role="presentation">
              <button class="nav-link fw-bold px-3 py-3" :class="{ active: activeTab === 'repactado' }"
                id="repactado-tab" type="button" role="tab" aria-controls="repactado"
                :aria-selected="activeTab === 'repactado'" @click="activeTab = 'repactado'">
                <i class="bi bi-file-earmark-text me-2"></i>
                Repactado
              </button>
            </li>
            <li class="nav-item" role="presentation">
              <button class="nav-link fw-bold px-3 py-3" :class="{ active: activeTab === 'rescicion' }"
                id="rescicion-tab" type="button" role="tab" aria-controls="rescicion"
                :aria-selected="activeTab === 'rescicion'" @click="activeTab = 'rescicion'">
                <i class="bi bi-file-earmark-x me-2"></i>
                Rescisión
              </button>
            </li>
            <li class="nav-item" role="presentation">
              <button class="nav-link fw-bold px-3 py-3" :class="{ active: activeTab === 'renovacion' }"
                id="renovacion-tab" type="button" role="tab" aria-controls="renovacion"
                :aria-selected="activeTab === 'renovacion'" @click="activeTab = 'renovacion'">
                <i class="bi bi-arrow-repeat me-2"></i>
                Renovaciones
              </button>
            </li>
          </ul>
        </div>

        <div class="card-body">
          <div class="tab-content">
            <div class="tab-pane fade" :class="{ 'show active': activeTab === 'reserva' }" id="reserva"
              role="tabpanel" aria-labelledby="reserva-tab">
              <div v-if="reservasFiltradas.length === 0" class="text-center text-muted py-5">
                <i class="bi bi-file-earmark-check fs-1 d-block mb-3"></i>
                <div class="fw-semibold">Reserva</div>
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
                    <tr v-for="item in reservasFiltradas" :key="item.id">
                      <td>{{ formatDate(item.fechaCarga) || '—' }}</td>
                      <td>{{ item.estado || '—' }}</td>
                      <td class="w-50">{{ item.observacion || '—' }}</td>
                      <td>{{ item.cargadoPor || '—' }}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div class="tab-pane fade" :class="{ 'show active': activeTab === 'contrato' }" id="contrato"
              role="tabpanel" aria-labelledby="contrato-tab">
              <div v-if="contratosFiltrados.length === 0" class="text-center text-muted py-5">
                <i class="bi bi-file-earmark-plus fs-1 d-block mb-3"></i>
                <div class="fw-semibold">Contratos Nuevos</div>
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
                    <tr v-for="item in contratosFiltrados" :key="item.id">
                      <td>{{ formatDate(item.fechaCarga) || '—' }}</td>
                      <td>{{ item.estado || '—' }}</td>
                      <td class="w-50">{{ item.observacion || '—' }}</td>
                      <td>{{ item.cargadoPor || '—' }}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div class="tab-pane fade" :class="{ 'show active': activeTab === 'inventario' }" id="inventario"
              role="tabpanel" aria-labelledby="inventario-tab">
              <div v-if="inventariosFiltrados.length === 0" class="text-center text-muted py-5">
                <i class="bi bi-tools fs-1 d-block mb-3"></i>
                <div class="fw-semibold">Inventario</div>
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
                    <tr v-for="item in inventariosFiltrados" :key="item.id">
                      <td>{{ formatDate(item.fechaCarga) || '—' }}</td>
                      <td>{{ item.estado || '—' }}</td>
                      <td class="w-50">{{ item.observacion || '—' }}</td>
                      <td>{{ item.cargadoPor || '—' }}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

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

            <div class="tab-pane fade" :class="{ 'show active': activeTab === 'renovacion' }" id="renovacion"
              role="tabpanel" aria-labelledby="renovacion-tab">
              <div v-if="renovacionesFiltradas.length === 0" class="text-center text-muted py-5">
                <i class="bi bi-arrow-repeat fs-1 d-block mb-3"></i>
                <div class="fw-semibold">Renovaciones</div>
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
                    <tr v-for="item in renovacionesFiltradas" :key="item.id">
                      <td>{{ formatDate(fechaFila(item)) || '—' }}</td>
                      <td>{{ estadoRenovacion(item) || '—' }}</td>
                      <td class="w-50">{{ observacionFila(item) || '—' }}</td>
                      <td>{{ usuarioFila(item) || '—' }}</td>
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
    validator: (valor) => ['rescicion', 'repactado', 'renovacion'].includes(valor),
  },
})

const emit = defineEmits(['close'])

const { formatDate } = useDateFormatter()
const { showError } = useToast()

const activeTab = ref('rescicion')
// Identificador de la última solicitud para descartar respuestas viejas al reabrir el modal.
let solicitudActual = 0
const reservas = ref([])
const contratos = ref([])
const inventarios = ref([])
const rescisiones = ref([])
const repactados = ref([])
const renovaciones = ref([])

/**
 * Obtiene el texto de observación de una fila, aceptando `observacion` u `observaciones`.
 *
 * @param {object} item Fila de observación.
 * @returns {string}
 */
const observacionFila = (item) => {
  if (typeof item?.observacion === 'string') return item.observacion
  if (typeof item?.observaciones === 'string') return item.observaciones
  return ''
}

/**
 * Conserva solo las filas útiles que tienen observaciones sin texto vacío.
 */
const tieneObservacion = (item) => observacionFila(item).trim() !== ''
const reservasFiltradas = computed(() => reservas.value.filter(tieneObservacion))
const contratosFiltrados = computed(() => contratos.value.filter(tieneObservacion))
const inventariosFiltrados = computed(() => inventarios.value.filter(tieneObservacion))
const rescisionesFiltradas = computed(() => rescisiones.value.filter(tieneObservacion))
const repactadosFiltrados = computed(() => repactados.value.filter(tieneObservacion))
const renovacionesFiltradas = computed(() => renovaciones.value.filter(tieneObservacion))

/**
 * Fecha de carga de la fila, aceptando el formato camelCase o snake_case.
 *
 * @param {object} item Fila de observación.
 * @returns {string|null}
 */
const fechaFila = (item) => item?.fechaCarga ?? item?.fecha_carga ?? null

/**
 * Estado de la carpeta de una renovación, aceptando `estado` o `estadoCarpeta`.
 *
 * @param {object} item Fila de renovación.
 * @returns {string|null}
 */
const estadoRenovacion = (item) => item?.estado ?? item?.estadoCarpeta ?? null

/**
 * Usuario que cargó la observación, aceptando el formato camelCase o aliases.
 *
 * @param {object} item Fila de observación.
 * @returns {string|null}
 */
const usuarioFila = (item) => item?.cargadoPor ?? item?.cargado_por ?? item?.usuario ?? null

/**
 * Vacía todas las listas de observaciones del modal.
 */
const limpiarObservaciones = () => {
  reservas.value = []
  contratos.value = []
  inventarios.value = []
  rescisiones.value = []
  repactados.value = []
  renovaciones.value = []
}

/**
 * Consulta a la API las observaciones del ciclo completo (reserva, contrato,
 * inventario, repactado y rescisión) de la fila seleccionada.
 */
const cargarObservaciones = async () => {
  if (!props.id) {
    solicitudActual++
    limpiarObservaciones()
    return
  }

  const idSolicitud = ++solicitudActual

  try {
    const { data } = await getObservacionesRescicion(props.id, props.origen)
    if (idSolicitud !== solicitudActual) return
    reservas.value = data?.data?.reservas ?? []
    contratos.value = data?.data?.contratos ?? []
    inventarios.value = data?.data?.inventarios ?? []
    rescisiones.value = data?.data?.rescisiones ?? []
    repactados.value = data?.data?.repactados ?? []
    renovaciones.value = data?.data?.renovaciones ?? []
  } catch (error) {
    if (idSolicitud !== solicitudActual) return
    limpiarObservaciones()
    showError('Error al obtener las observaciones.')
    console.error('Error al obtener las observaciones:', error)
  }
}

// Al abrir se muestran las observaciones de la fila; al cerrar se limpian.
watch(
  () => props.show,
  (isShown) => {
    if (isShown) {
      if (props.origen === 'repactado') {
        activeTab.value = 'repactado'
      } else if (props.origen === 'renovacion') {
        activeTab.value = 'renovacion'
      } else {
        activeTab.value = 'rescicion'
      }
      cargarObservaciones()
    } else {
      solicitudActual++
      limpiarObservaciones()
    }
  },
  { immediate: true }
)
</script>
