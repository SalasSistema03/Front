<template>
  <baseModal :show="show" size="lg" @close="emit('close')">
    <template #title>Observación</template>
    <template #body>
      <div class="card shadow-sm border-0 modal-observacion-card">

        <!-- NAV -->
        <div class="card-header bg-white border-bottom p-0">
          <ul class="nav nav-tabs card-header-tabs m-0" id="procesoReservaTabs" role="tablist">

            <!-- RESERVA -->
            <li class="nav-item" role="presentation">
              <button class="nav-link fw-bold px-4 py-3"
                :class="{ 'active': activeTab === 'reserva' }" id="reserva-tab"
                @click="activeTab = 'reserva'" type="button" role="tab" aria-controls="reserva"
                :aria-selected="activeTab === 'reserva'">
                <i class="bi bi-file-earmark-text me-2"></i>
                Reserva
              </button>
            </li>

            <!-- CONTRATOS NUEVOS -->
            <li class="nav-item" role="presentation">
              <button class="nav-link fw-bold px-4 py-3" :class="{ 'active': activeTab === 'contrato' }"
                id="contratos-nuevos-tab" @click="activeTab = 'contrato'" type="button"
                role="tab" aria-controls="contratos-nuevos" :aria-selected="activeTab === 'contrato'">
                <i class="bi bi-file-earmark-plus me-2"></i>
                Contratos Nuevos
              </button>
            </li>

            <!-- INVENTARIO -->
            <li class="nav-item" role="presentation">
              <button class="nav-link fw-bold px-3 py-3" :class="{ 'active': activeTab === 'inventario' }"
                id="servicios-tecnico-tab" @click="activeTab = 'inventario'" type="button"
                role="tab" aria-controls="servicios-tecnico" :aria-selected="activeTab === 'inventario'">
                <i class="bi bi-tools me-2"></i>
                Inventario
              </button>
            </li>

            <!-- REPACTADO -->
            <li class="nav-item" role="presentation">
              <button class="nav-link fw-bold px-3 py-3" :class="{ 'active': activeTab === 'repactado' }"
                id="repactado-proceso-tab" @click="activeTab = 'repactado'" type="button"
                role="tab" aria-controls="repactado-proceso" :aria-selected="activeTab === 'repactado'">
                <i class="bi bi-file-earmark-text me-2"></i>
                Repactado
              </button>
            </li>

            <!-- RESCISIÓN -->
            <li class="nav-item" role="presentation">
              <button class="nav-link fw-bold px-3 py-3" :class="{ 'active': activeTab === 'rescicion' }"
                id="rescicion-proceso-tab" @click="activeTab = 'rescicion'" type="button"
                role="tab" aria-controls="rescicion-proceso" :aria-selected="activeTab === 'rescicion'">
                <i class="bi bi-file-earmark-x me-2"></i>
                Rescisión
              </button>
            </li>

            <!-- RENOVACIONES -->
            <li class="nav-item" role="presentation">
              <button class="nav-link fw-bold px-3 py-3" :class="{ 'active': activeTab === 'renovacion' }"
                id="renovacion-proceso-tab" @click="activeTab = 'renovacion'" type="button"
                role="tab" aria-controls="renovacion-proceso" :aria-selected="activeTab === 'renovacion'">
                <i class="bi bi-arrow-repeat me-2"></i>
                Renovaciones
              </button>
            </li>

          </ul>
        </div>

        <!-- CONTENIDO DE LAS TABS -->
        <div class="card-body">

          <div class="tab-content" id="procesoReservaTabsContent">

            <!-- ================================= -->
            <!-- TAB RESERVA -->
            <!-- ================================= -->
            <div class="tab-pane fade" :class="{ 'show active': activeTab === 'reserva' }"
              id="reserva" role="tabpanel" aria-labelledby="reserva-tab">
              <div class="proceso_reserva_tabla_contenedor_obserbaciones">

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
                    <tr v-for="item in historial" :key="item.id">
                      <td>{{ item.fecha_carga }}</td>

                      <td>
                        {{ item.estado.estado }}
                      </td>

                      <td class="w-50">
                        {{ item.observaciones }}
                      </td>

                      <td>
                        {{ item.quien_cargo }}
                      </td>
                    </tr>
                  </tbody>

                </table>

              </div>

            </div>


            <!-- ================================= -->
            <!-- TAB CONTRATOS NUEVOS -->
            <!-- ================================= -->
            <div class="tab-pane fade" :class="{ 'show active': activeTab === 'contrato' }" id="contratos-nuevos"
              role="tabpanel" aria-labelledby="contratos-nuevos-tab">

              <div v-if="contratosNuevosFiltrados.length == 0" class="text-center text-muted py-5">

                <i class="bi bi-file-earmark-plus fs-1 d-block mb-3"></i>

                <div class="fw-semibold">
                  Contratos Nuevos
                </div>

                <small>
                  Aquí se mostrará la información de los contratos nuevos.
                </small>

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
                    <tr v-for="item in contratosNuevosFiltrados" :key="item.id">
                      <!--    {{ item }} -->
                      <td>{{ item.fecha_carga }}</td>
                      <td>{{ item.nombre_estado }}</td>
                      <td>{{ observacionFila(item) }}</td>
                      <td>{{ item.nombre_usuario }}</td>
                    </tr>
                  </tbody>

                </table>


              </div>

            </div>

            <!-- ================================= -->
            <!-- TAB INVENTARIO -->
            <!-- ================================= -->
            <div class="tab-pane fade" :class="{ 'show active': activeTab === 'inventario' }" id="servicios-tecnico"
              role="tabpanel" aria-labelledby="servicios-tecnico-tab">

              <div v-if="historialDptoNuevos.length == 0" class="text-center text-muted py-5">

                <i class="bi bi-file-earmark-plus fs-1 d-block mb-3"></i>

                <div class="fw-semibold">
                  Inventario
                </div>

                <small>
                  Aquí se mostrará la información del inventario.
                </small>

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
                    <tr v-for="item in historialDptoNuevos" :key="item.id">
                      <td>{{ item.fecha_carga }}</td>
                      <td>{{ item.estado.estado }}</td>
                      <td>{{ item.observaciones }}</td>
                      <td>{{ item.quien_cargo.username }}</td>
                    </tr>
                  </tbody>

                </table>


              </div>


            </div>

            <!-- ================================= -->
            <!-- TAB REPACTADO -->
            <!-- ================================= -->
            <div class="tab-pane fade" :class="{ 'show active': activeTab === 'repactado' }" id="repactado-proceso"
              role="tabpanel" aria-labelledby="repactado-proceso-tab">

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

            <!-- ================================= -->
            <!-- TAB RESCISIÓN -->
            <!-- ================================= -->
            <div class="tab-pane fade" :class="{ 'show active': activeTab === 'rescicion' }" id="rescicion-proceso"
              role="tabpanel" aria-labelledby="rescicion-proceso-tab">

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

            <!-- ================================= -->
            <!-- TAB RENOVACIONES -->
            <!-- ================================= -->
            <div class="tab-pane fade" :class="{ 'show active': activeTab === 'renovacion' }" id="renovacion-proceso"
              role="tabpanel" aria-labelledby="renovacion-proceso-tab">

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
  </baseModal>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import BaseModal from '@/components/base/BaseModal.vue'
import { useDateFormatter } from '@/composables/useDateFormatter'
import { useToast } from '@/composables/useToast'
import { getHistorialReservaAlquiler } from '@/Services/api/Atcl/Alquiler/Alquiler'

const { formatDate } = useDateFormatter()
const { showError } = useToast()
const historial = ref([])
const historialContratoNuevos = ref([])
const historialDptoNuevos = ref([])
const historialRepactados = ref([])
const historialResciciones = ref([])
const historialRenovaciones = ref([])
const activeTab = ref('reserva')
// Identificador de la última solicitud para descartar respuestas viejas al reabrir el modal.
let solicitudActual = 0

/**
 * Obtiene el texto de observación de una fila, aceptando `observacion` u `observaciones`.
 * Devuelve el primer valor con contenido real (no vacío ni solo espacios); si
 * ambos faltan o están en blanco, devuelve una cadena vacía.
 *
 * @param {object} item Fila de observación.
 * @returns {string}
 */
const observacionFila = (item) => {
  if (typeof item?.observacion === 'string' && item.observacion.trim() !== '') {
    return item.observacion
  }
  if (typeof item?.observaciones === 'string' && item.observaciones.trim() !== '') {
    return item.observaciones
  }
  return ''
}

/**
 * Conserva solo las filas que contienen una observación con texto no vacío.
 */
const tieneObservacion = (item) => observacionFila(item).trim() !== ''
/**
 * Filas de Contratos Nuevos que tienen observación cargada (igual que las
 * pestañas Repactado, Rescisión y Renovaciones). El template usa este
 * computed tanto para el estado vacío como para las filas de la tabla.
 */
const contratosNuevosFiltrados = computed(() =>
  historialContratoNuevos.value.filter(tieneObservacion)
)
const repactadosFiltrados = computed(() => historialRepactados.value.filter(tieneObservacion))
const rescisionesFiltradas = computed(() => historialResciciones.value.filter(tieneObservacion))
const renovacionesFiltradas = computed(() => historialRenovaciones.value.filter(tieneObservacion))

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

const props = defineProps({
  show: {
    type: Boolean,
    default: false,
  },
  observacion: {
    type: String,
    default: '',
  },
  sector: {
    type: String,
    default: '',
  },
  soloObservacion: {
    type: Boolean,
    default: false,
  },
})


/**
 * Vacía todas las listas de observaciones del modal.
 */
const limpiarHistorial = () => {
  historial.value = []
  historialContratoNuevos.value = []
  historialDptoNuevos.value = []
  historialRepactados.value = []
  historialResciciones.value = []
  historialRenovaciones.value = []
}

/**
 * Obtiene el historial del proceso seleccionado y llena todas las pestañas.
 * Descarta la respuesta si mientras tanto se abrió otra solicitud, para no
 * pisar los datos con una respuesta vieja.
 */
const getHistorialSeleccionado = async () => {

  const idSolicitud = ++solicitudActual

  try {
    const response = await getHistorialReservaAlquiler(props.observacion)
    if (idSolicitud !== solicitudActual) return
    historial.value = response.data.resultado ?? []
    historialContratoNuevos.value = response.data.historialContratoNuevos ?? []
    historialDptoNuevos.value = response.data.historialDptoNuevos ?? []
    historialRepactados.value = response.data.historialRepactados ?? []
    historialResciciones.value = response.data.historialResciciones ?? []
    historialRenovaciones.value = response.data.historialRenovaciones ?? []
  } catch (error) {
    if (idSolicitud !== solicitudActual) return
    limpiarHistorial()
    showError('Error al obtener el historial')
    console.error('Error al obtener el historial', error)
  }
}

watch(() => props.show, (newVal) => {
  if (newVal) {
    activeTab.value = ['contrato', 'inventario', 'repactado', 'rescicion', 'renovacion'].includes(props.sector)
      ? props.sector
      : 'reserva'
    if (props.observacion) {
      getHistorialSeleccionado()
    } else {
      solicitudActual++
      limpiarHistorial()
    }
  } else {
    solicitudActual++
    limpiarHistorial()
  }
}, { immediate: true })
const emit = defineEmits(['close', 'success'])
</script>
