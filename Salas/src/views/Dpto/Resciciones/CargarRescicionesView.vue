<template>
  <NavComponent />
  <!-- Aseguramos que el contenido empiece debajo del Nav -->

  <div class="row mx-1">
    <div class="col-lg-6 p-0">
      <div class="card">
        <div class="card-header d-flex card-header-tasaciones">
          <i class="bi bi-cloud-upload me-2"></i>
          <p>Cargar Resciciones</p>
        </div>
        <div class="card-body">
          <div class="row g-2 align-items-end">
            <div class="col-3 form-group">
              <label>Mes</label>
              <select class="form-select form-select-sm" v-model="mesSeleccionado">
                <option v-for="(mes, index) in meses" :key="index" :value="index + 1">{{ mes }}</option>
              </select>
            </div>
            <div class="col-2 form-group">
              <label>Año</label>
              <input type="number" class="form-control form-control-sm" v-model.number="anioSeleccionado"
                :min="ANIO_MINIMO" :max="ANIO_MAXIMO">
            </div>
            <div class="col-3 form-group">
              <label>Empresa</label>
              <select class="form-select form-select-sm" v-model="empresaSeleccionada">
                <option value="1">Atilio Salas SRL</option>
                <option value="2">Dolly J. Pianesi</option>
                <option value="3">Giusiano Maria Florencia</option>
              </select>
            </div>
            <div class="col-4">
              <button class="btn btn-primary w-100 btn-sm"
                @click="cargarResciciones(mesSeleccionado, anioSeleccionado, empresaSeleccionada)">Cargar</button>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div class="col-lg-6 pl-1">
      <div class="card">
        <div class="card-header d-flex card-header-tasaciones">
          <i class="bi bi-funnel me-2"></i>
          <p>Filtrar Resciciones</p>
        </div>
        <div class="card-body">
          <div class="row g-2 align-items-end">
            <div class="col-6 col-md-4 col-xl-2 form-group">
              <label>Folio</label>
              <input type="number" class="form-control form-control-sm" v-model.number="folioSeleccionado"
                :min="FOLIO_MINIMO" :max="FOLIO_MAXIMO">
            </div>
            <div class="col-6 col-md-4 col-xl-2 form-group">
              <label>Mes</label>
              <select class="form-select form-select-sm" v-model="mesSeleccionado">
                <option v-for="(mes, index) in meses" :key="index" :value="index + 1">{{ mes }}</option>
              </select>
            </div>
            <div class="col-6 col-md-4 col-xl-2 form-group">
              <label>Año</label>
              <input type="number" class="form-control form-control-sm" v-model.number="anioSeleccionado"
                :min="ANIO_MINIMO" :max="ANIO_MAXIMO">
            </div>
            <div class="col-6 col-md-4 col-xl-2 form-group">
              <label>Empresa</label>
              <select class="form-select form-select-sm" v-model="empresaSeleccionada">
                <option value="1">Atilio Salas SRL</option>
                <option value="2">Dolly J. Pianesi</option>
                <option value="3">Giusiano Maria Florencia</option>
              </select>
            </div>
            <div class="col-12 col-md-8 col-xl-2 form-group">
              <label>Domicilio</label>
              <SelectPredictivo v-model="domicilioSeleccionado" :items="domiciliosDisponibles"
                label-key="nombre" value-key="id" placeholder="Buscar por domicilio..." />
            </div>

            <div class="col-12 col-md-4 col-xl-2">
              <button class="btn btn-primary w-100 btn-sm"
                @click="filtrarResciciones(folioSeleccionado, mesSeleccionado, anioSeleccionado, empresaSeleccionada, domicilioSeleccionado)">Buscar</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>

  <div class="card mt-1 mx-1">
    <div class="card-header d-flex flex-wrap align-items-center gap-2 card-header-tasaciones">
      <div class="d-flex align-items-center">
        <i class="bi bi-table me-2"></i>
        <p class="mb-0">Listado de Resciciones</p>
        <span v-if="periodoListado" class="badge text-bg-light border ms-2 tasaciones-periodo-listado">
          {{ meses[periodoListado.mes - 1] }} {{ periodoListado.anio }}
        </span>
      </div>
      <div class="tasaciones-leyenda-estados ms-auto" aria-label="Referencias de situación">
        <span class="tasaciones-leyenda-estado tasaciones-leyenda-estado--rescision">
          <i class="tasaciones-leyenda-color" aria-hidden="true"></i> Rescisión
        </span>
        <span class="tasaciones-leyenda-estado tasaciones-leyenda-estado--reingreso">
          <i class="tasaciones-leyenda-color" aria-hidden="true"></i> Reingreso
        </span>
        <span class="tasaciones-leyenda-estado tasaciones-leyenda-estado--retiro-rescision">
          <i class="tasaciones-leyenda-color" aria-hidden="true"></i> Retiro
        </span>
      </div>
    </div>
    <div class="card-body">
      <div class="table-responsive repactado_tabla_contenedor">
        <table id="tablaResciciones" class="table table-striped table-hover proceso_reserva_table text-center align-middle">
          <thead>
            <tr>
              <th>Folio</th>
              <th>Vencimiento Contrato</th>
              <th>Domicilio</th>
              <th>Cochera</th>
              <th>Situación</th>
              <th>Propietario</th>
              <th>Fecha Verificación</th>
              <th>Verificado</th>
              <th>Fecha de Cierre</th>
              <th class="acciones-tasaciones">Acciones</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in rescisiones" :key="item.id">
              <td><span :class="claseFolioPorSituacion(item.situacion)">{{ item.folio ?? '-' }}</span></td>
              <td>{{ formatDate(item.vencimientoContrato) || '-' }}</td>
              <td>{{ item.direccion || '-' }}</td>
              <td>{{ item.cochera || '-' }}</td>
              <td>{{ item.situacion || '-' }}</td>
              <td>{{ item.propietario || '-' }}</td>
              <td>{{ formatDate(item.fechaVerificacion) || '-' }}</td>
              <td>{{ item.verificado || '-' }}</td>
              <td>{{ formatDate(item.fechaCierre) || '-' }}</td>
              <td>
                <div class="dropdown">
                  <button class="btn btn-outline-primary btn-sm dropdown-toggle" type="button"
                    data-bs-toggle="dropdown" data-bs-popper-config='{"strategy":"fixed"}' aria-expanded="false">
                    Acciones
                  </button>
                  <ul class="dropdown-menu dropdown-menu-end">
                    <li>
                      <button type="button" class="dropdown-item" @click="editarRescicion(item)">
                        <i class="bi bi-pencil-square me-2"></i>Editar
                      </button>
                    </li>
                    <li>
                      <button type="button" class="dropdown-item" @click="verObservaciones(item)">
                        <i class="bi bi-eye me-2"></i>Ver observaciones
                      </button>
                    </li>
                  </ul>
                </div>
              </td>
            </tr>
            <tr v-if="rescisiones.length === 0">
              <td colspan="10" class="text-muted py-3">
                No se encontraron registros de rescisión.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>

  <ModalRescicion :show="mostrarModal" :rescicion-data="rescicionAEditar" @close="cerrarModal"
    @rescicionGuardada="recargarResciciones" />
  <ModalObservacionesRescicion :show="showModalObservacion" :id="rescicionObservadaId" origen="rescicion"
    @close="cerrarModalObservacion" />
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import NavComponent from '../../../components/NavComponent.vue'
import ModalRescicion from '../../../components/Dpto/Resciciones/ModalRescicion.vue'
import ModalObservacionesRescicion from '@/components/Dpto/Resciciones/ModalObservacionesRescicion.vue'
import SelectPredictivo from '@/components/base/SelectPredictivo.vue'
import { useToast } from '@/composables/useToast'
import { useDateFormatter } from '@/composables/useDateFormatter'
import { getRescicionesMes, getRescicionesFiltrado } from '@/Services/api/Contrato/Rescicion.js'

const { showError, showSuccess, showWarning, handleApiError } = useToast()
const { formatDate } = useDateFormatter()

const mostrarModal = ref(false)
const showModalObservacion = ref(false)
const rescicionObservadaId = ref(null)
const rescicionAEditar = ref(null)
const meses = ref(['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'])

const hoy = new Date()
const ANIO_MINIMO = 2026
const ANIO_MAXIMO = hoy.getFullYear() + 50
const FOLIO_MINIMO = 0
const FOLIO_MAXIMO = 100000

const mesSeleccionado = ref(hoy.getMonth() + 1)
const anioSeleccionado = ref(Math.min(Math.max(hoy.getFullYear(), ANIO_MINIMO), ANIO_MAXIMO))
const empresaSeleccionada = ref('1')
const folioSeleccionado = ref(null)
const domicilioSeleccionado = ref('')
const domiciliosDisponibles = ref([])
// Período de la última consulta que actualizó la tabla, para mostrarlo en el encabezado.
const periodoListado = ref(null)

// Rescisiones que se muestran en el listado.
const rescisiones = ref([])

// Secuencia para descartar respuestas viejas de las sugerencias de domicilio.
let secuenciaDomicilios = 0

/**
 * Carga las direcciones únicas del período y la empresa seleccionados para el
 * predictivo de domicilio. Descarta respuestas de pedidos anteriores y limpia
 * la selección si la dirección ya no está disponible.
 *
 * @param {number|string} mes Mes (1-12).
 * @param {number|string} anio Año de 4 dígitos.
 * @param {number|string} empresa Empresa (1-3).
 */
const cargarDomiciliosDisponibles = async (mes, anio, empresa) => {
  const secuencia = ++secuenciaDomicilios
  const empresaNum = Number(empresa)
  const anioNum = Number(anio)
  const mesNum = Number(mes)

  if (!Number.isInteger(empresaNum) || empresaNum < 1 || empresaNum > 3 ||
    !Number.isInteger(anioNum) || anioNum < ANIO_MINIMO || anioNum > ANIO_MAXIMO ||
    !Number.isInteger(mesNum) || mesNum < 1 || mesNum > 12) {
    domiciliosDisponibles.value = []
    domicilioSeleccionado.value = ''
    return
  }

  try {
    const { data } = await getRescicionesFiltrado(null, mes, anio, empresa)

    if (secuencia !== secuenciaDomicilios) return

    const direcciones = (data?.data ?? [])
      .map((fila) => (typeof fila?.direccion === 'string' ? fila.direccion.trim() : ''))
      .filter((direccion) => direccion !== '')

    domiciliosDisponibles.value = [...new Set(direcciones)].map((direccion) => ({
      id: direccion,
      nombre: direccion,
    }))

    if (domicilioSeleccionado.value &&
      !domiciliosDisponibles.value.some((item) => item.id === domicilioSeleccionado.value)) {
      domicilioSeleccionado.value = ''
    }
  } catch (error) {
    if (secuencia !== secuenciaDomicilios) return
    domiciliosDisponibles.value = []
    domicilioSeleccionado.value = ''
  }
}

watch([mesSeleccionado, anioSeleccionado, empresaSeleccionada], ([mes, anio, empresa]) => {
  cargarDomiciliosDisponibles(mes, anio, empresa)
})

onMounted(() => {
  cargarDomiciliosDisponibles(mesSeleccionado.value, anioSeleccionado.value, empresaSeleccionada.value)
  filtrarResciciones(folioSeleccionado.value, mesSeleccionado.value, anioSeleccionado.value, empresaSeleccionada.value, domicilioSeleccionado.value)
})

const validarEmpresa = (empresa) => {
  const empresaNum = Number(empresa)

  if (!Number.isInteger(empresaNum) || empresaNum < 1 || empresaNum > 3) {
    showError('Debe seleccionar una empresa válida.')
    return false
  }

  return true
}

const validarPeriodo = (mes, anio) => {
  const anioNum = Number(anio)

  if (!Number.isInteger(anioNum) || anioNum < ANIO_MINIMO) {
    showError(`El año no puede ser menor a ${ANIO_MINIMO}.`)
    return false
  }

  if (anioNum > ANIO_MAXIMO) {
    showError(`El año no puede ser mayor a ${ANIO_MAXIMO}.`)
    return false
  }

  if (!Number.isInteger(Number(mes)) || Number(mes) < 1 || Number(mes) > 12) {
    showError('Debe seleccionar un mes válido.')
    return false
  }

  return true
}

/**
 * Devuelve la clase CSS del folio según la situación de la rescisión o repactado.
 *
 * @param {string|null|undefined} situacion
 * @returns {string}
 */
const claseFolioPorSituacion = (situacion) => {
  switch (situacion) {
    case 'RESCICION':
      return 'tasaciones-folio--rescision'
    case 'Reingresa':
    case 'Reingreso':
      return 'tasaciones-folio--reingreso'
    case 'Retira Prop':
    case 'Retiro':
      return 'tasaciones-folio--retiro-rescision'
    default:
      return ''
  }
}

const validarFolio = (folio) => {
  // Sin folio se filtra el período completo; si se informa, debe estar en el rango.
  if (folio === null || folio === undefined || folio === '') return true

  const folioNum = Number(folio)

  if (!Number.isInteger(folioNum) || folioNum < FOLIO_MINIMO || folioNum > FOLIO_MAXIMO) {
    showError(`El folio debe estar entre ${FOLIO_MINIMO} y ${FOLIO_MAXIMO}.`)
    return false
  }

  return true
}

const nombresEmpresas = {
  1: 'Atilio Salas SRL',
  2: 'Dolly J. Pianesi',
  3: 'Giusiano Maria Florencia',
}

const cargarResciciones = async (mes, anio, empresa) => {
  if (!validarEmpresa(empresa)) return
  if (!validarPeriodo(mes, anio)) return
  try {
    const { data } = await getRescicionesMes(mes, anio, empresa)
    const resultados = data?.data ?? []

    if (resultados.length === 0) {
      showWarning(
        `No se encontraron rescisiones para ${meses.value[Number(mes) - 1]} ${anio} en ${nombresEmpresas[Number(empresa)]}.`
      )
      return
    }

    showSuccess('Rescisiones cargadas correctamente.')
  } catch (error) {
    handleApiError(error)
  }
}

const filtrarResciciones = async (folio, mes, anio, empresa, domicilio = '') => {
  if (!validarEmpresa(empresa)) return
  if (!validarPeriodo(mes, anio)) return
  if (!validarFolio(folio)) return

  try {
    const filtros = domicilio ? { domicilio } : {}
    const respuesta = domicilio
      ? await getRescicionesFiltrado(folio, mes, anio, empresa, filtros)
      : await getRescicionesFiltrado(folio, mes, anio, empresa)
    const resultados = respuesta.data?.data ?? []
    // La consulta tuvo éxito: el período mostrado en el encabezado pasa a ser el de este pedido.
    periodoListado.value = { mes: Number(mes), anio: Number(anio) }

    if (resultados.length === 0) {
      rescisiones.value = []
      showWarning(
        `No se encontraron rescisiones para ${meses.value[Number(mes) - 1]} ${anio} en ${nombresEmpresas[Number(empresa)]}.`
      )
      return
    }

    rescisiones.value = resultados
    showSuccess('Rescisiones encontradas correctamente.')
  } catch (error) {
    handleApiError(error)
  }
}

const editarRescicion = (item) => {
  rescicionAEditar.value = item
  mostrarModal.value = true
}

const cerrarModal = () => {
  mostrarModal.value = false
  rescicionAEditar.value = null
}

/**
 * Abre el modal de observaciones del período con la fila seleccionada.
 *
 * @param {Object} item Fila de rescisión seleccionada.
 */
const verObservaciones = (item) => {
  rescicionObservadaId.value = item?.id ?? null
  showModalObservacion.value = true
}

/**
 * Cierra el modal de observaciones y limpia la fila seleccionada.
 */
const cerrarModalObservacion = () => {
  showModalObservacion.value = false
  rescicionObservadaId.value = null
}

const recargarResciciones = () => {
  // Vuelve a traer el listado para reflejar lo que se guardó en el modal.
  filtrarResciciones(folioSeleccionado.value, mesSeleccionado.value, anioSeleccionado.value, empresaSeleccionada.value, domicilioSeleccionado.value)
}
</script>
