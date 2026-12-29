<template>
  <NavComponent />
  <!-- Aseguramos que el contenido empiece debajo del Nav -->

  <div class="row mx-1">
    <div class="col-12 p-0">
      <div class="card">
        <div class="card-header d-flex card-header-tasaciones">
          <i class="bi bi-funnel me-2"></i>
          <p>Filtrar Renovaciones</p>
        </div>
        <div class="card-body">
          <div class="row g-2 align-items-end">
            <div class="col-6 col-md-4 col-xl-1 form-group">
              <label>Folio</label>
              <input type="number" class="form-control form-control-sm" v-model.number="folioSeleccionado"
                :min="FOLIO_MINIMO" :max="FOLIO_MAXIMO">
            </div>
            <div class="col-6 col-md-4 col-xl-1 form-group">
              <label>Mes</label>
              <select class="form-select form-select-sm" v-model="mesSeleccionado">
                <option v-for="(mes, index) in meses" :key="index" :value="index + 1">{{ mes }}</option>
              </select>
            </div>
            <div class="col-6 col-md-4 col-xl-1 form-group">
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
            <div class="col-12 col-md-8 col-xl-5 form-group">
              <label>Domicilio</label>
              <SelectPredictivo v-model="domicilioSeleccionado" :items="domiciliosDisponibles"
                label-key="nombre" value-key="id" placeholder="Buscar por domicilio..." />
            </div>

            <div class="col-12 col-md-4 col-xl-2">
              <button class="btn btn-primary w-100 btn-sm" :disabled="cargando"
                @click="filtrarRenovaciones(folioSeleccionado, mesSeleccionado, anioSeleccionado, empresaSeleccionada, domicilioSeleccionado)">
                <span v-if="cargando" class="spinner-border spinner-border-sm me-1" role="status"
                  aria-hidden="true"></span>Buscar
              </button>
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
        <p class="mb-0">Listado de Renovaciones</p>
        <span v-if="periodoListado" class="badge text-bg-light border ms-2 tasaciones-periodo-listado">
          {{ meses[periodoListado.mes - 1] }} {{ periodoListado.anio }}
        </span>
      </div>
    </div>
    <div class="card-body">
      <div class="table-responsive repactado_tabla_contenedor">
        <table id="tablaRenovaciones" class="table table-striped table-hover proceso_reserva_table text-center align-middle">
          <thead>
            <tr>
              <th>FOLIO</th>
              <th>DOMICILIO</th>
              <th>ESTADO</th>
              <th>CIERRE REPACTADO</th>
              <th>GESTOR REPACTADO</th>
              <th>PEDIDO DE DOCUMENTACIÓN</th>
              <th>DOCUMENTACIÓN COMPLETA</th>
              <th>PRE APROBACIÓN</th>
              <th>CONFECCIÓN DE CONTRATO</th>
              <th>ESTADO DE LA CARPETA</th>
              <th>CONDICIÓN</th>
              <th>SITUACIÓN</th>
              <th class="acciones-tasaciones">ACCIONES</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in renovaciones" :key="item.id">
              <td>{{ valorTexto(item.folio) }}</td>
              <td>{{ domicilioFila(item) }}</td>
              <td>{{ valorTexto(item.estado) }}</td>
              <td>{{ formatDate(item.cierre) || '-' }}</td>
              <td>{{ valorTexto(item.gestorRepactado) }}</td>
              <td>{{ formatDate(item.pedidoDocumentacion) || '-' }}</td>
              <td>{{ formatDate(item.documentacionCompleta) || '-' }}</td>
              <td>{{ formatDate(item.fechaPreAprobacion) || '-' }}</td>
              <td>{{ formatDate(item.fechaConfeccionContrato) || '-' }}</td>
              <td>{{ valorTexto(item.estadoCarpeta) }}</td>
              <td>{{ valorTexto(item.condicion) }}</td>
              <td>{{ valorTexto(item.situacion) }}</td>
              <td>
                <button type="button" class="btn btn-outline-primary btn-sm px-2 py-1 shadow-sm me-1"
                  title="Editar renovación" aria-label="Editar renovación" @click="editarRenovacion(item)">
                  <i class="bi bi-pencil-square"></i>
                </button>
                <button type="button" class="btn btn-outline-secondary btn-sm px-2 py-1 shadow-sm"
                  title="Ver observaciones" aria-label="Ver observaciones" @click="verObservaciones(item)">
                  <i class="bi bi-eye"></i>
                </button>
              </td>
            </tr>
            <tr v-if="renovaciones.length === 0">
              <td colspan="19" class="text-muted py-3">
                No se encontraron registros de renovación.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>

  <ModalRenovacion :show="mostrarModal" :renovacion-data="renovacionAEditar" @close="cerrarModal"
    @renovacionGuardada="recargarRenovaciones" />
  <ModalObservacionesRescicion :show="showModalObservacion" :id="renovacionObservadaId" origen="renovacion"
    @close="cerrarModalObservacion" />
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import NavComponent from '../../../components/NavComponent.vue'
import ModalRenovacion from '@/components/Contratos/Renovaciones/ModalRenovacion.vue'
import ModalObservacionesRescicion from '@/components/Dpto/Resciciones/ModalObservacionesRescicion.vue'
import SelectPredictivo from '@/components/base/SelectPredictivo.vue'
import { useToast } from '@/composables/useToast'
import { useDateFormatter } from '@/composables/useDateFormatter'
import { getRenovacionesFiltrado } from '@/Services/api/Contrato/Renovacion.js'

const { showError, showSuccess, showWarning, handleApiError } = useToast()
const { formatDate } = useDateFormatter()

const mostrarModal = ref(false)
const renovacionAEditar = ref(null)
const showModalObservacion = ref(false)
const renovacionObservadaId = ref(null)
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
// Indica que la búsqueda principal está en curso para bloquear el botón.
const cargando = ref(false)

// Renovaciones que se muestran en el listado.
const renovaciones = ref([])

// Secuencia para descartar respuestas viejas de las sugerencias de domicilio.
let secuenciaDomicilios = 0

const nombresEmpresas = {
  1: 'Atilio Salas SRL',
  2: 'Dolly J. Pianesi',
  3: 'Giusiano Maria Florencia',
}

/**
 * Devuelve el texto a mostrar para un valor de la fila, con guion si está vacío.
 *
 * @param {string|number|null|undefined} valor Valor recibido desde la API.
 * @returns {string|number}
 */
const valorTexto = (valor) => {
  if (valor === null || valor === undefined || valor === '') return '-'
  return valor
}

/**
 * Centraliza el nombre del domicilio en las filas de renovación.
 * Prioriza `domicilioCompleto` (incluye cochera y número, piso y depto) y cae a
 * `direccion` o al alias `domicilio` si no viene informado.
 *
 * @param {object} item Fila de renovación.
 * @returns {string} Domicilio completo o guion si no viene informado.
 */
const domicilioFila = (item) => {
  const domicilio = item?.domicilioCompleto ?? item?.direccion ?? item?.domicilio
  if (typeof domicilio !== 'string' || domicilio.trim() === '') return '-'
  return domicilio.trim()
}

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
    const { data } = await getRenovacionesFiltrado({ mes, anio, empresa })

    if (secuencia !== secuenciaDomicilios) return

    const direcciones = (data?.data ?? [])
      .map((fila) => {
        const direccion = fila?.direccion ?? fila?.domicilio
        return typeof direccion === 'string' ? direccion.trim() : ''
      })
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

/**
 * Verifica que se haya informado al menos un filtro, según lo exige el backend.
 *
 * @param {object} filtros Valores actuales de los filtros.
 * @returns {boolean}
 */
const validarAlMenosUnFiltro = ({ folio, mes, anio, empresa, direccion }) => {
  const hayFiltro = [folio, mes, anio, empresa, direccion]
    .some((valor) => valor !== null && valor !== undefined && String(valor).trim() !== '')

  if (!hayFiltro) {
    showError('Ingresá al menos un filtro para buscar.')
    return false
  }

  return true
}

watch([mesSeleccionado, anioSeleccionado, empresaSeleccionada], ([mes, anio, empresa]) => {
  cargarDomiciliosDisponibles(mes, anio, empresa)
})

onMounted(() => {
  cargarDomiciliosDisponibles(mesSeleccionado.value, anioSeleccionado.value, empresaSeleccionada.value)
  filtrarRenovaciones(folioSeleccionado.value, mesSeleccionado.value, anioSeleccionado.value, empresaSeleccionada.value, domicilioSeleccionado.value)
})

/**
 * Consulta las renovaciones según los filtros indicados y actualiza el listado.
 *
 * @param {number|string|null} folio Folio opcional.
 * @param {number|string} mes Mes (1-12).
 * @param {number|string} anio Año de 4 dígitos.
 * @param {number|string} empresa Empresa (1-3).
 * @param {string} domicilio Domicilio seleccionado en el predictivo.
 */
const filtrarRenovaciones = async (folio, mes, anio, empresa, domicilio = '') => {
  if (!validarEmpresa(empresa)) return
  if (!validarPeriodo(mes, anio)) return
  if (!validarFolio(folio)) return
  if (!validarAlMenosUnFiltro({ folio, mes, anio, empresa, direccion: domicilio })) return

  cargando.value = true

  try {
    const params = {
      mes,
      anio,
      empresa,
      folio,
      direccion: domicilio || '',
    }
    const { data } = await getRenovacionesFiltrado(params)
    const resultados = data?.data ?? []
    // La consulta tuvo éxito: el período mostrado en el encabezado pasa a ser el de este pedido.
    periodoListado.value = { mes: Number(mes), anio: Number(anio) }

    if (resultados.length === 0) {
      renovaciones.value = []
      showWarning(
        `No se encontraron renovaciones para ${meses.value[Number(mes) - 1]} ${anio} en ${nombresEmpresas[Number(empresa)]}.`
      )
      return
    }

    renovaciones.value = resultados
    showSuccess('Renovaciones encontradas correctamente.')
  } catch (error) {
    handleApiError(error)
  } finally {
    cargando.value = false
  }
}

/**
 * Abre el modal de edición con la fila seleccionada.
 *
 * @param {object} item Fila de renovación seleccionada.
 */
const editarRenovacion = (item) => {
  renovacionAEditar.value = item
  mostrarModal.value = true
}

/**
 * Cierra el modal de edición y limpia la fila seleccionada.
 */
const cerrarModal = () => {
  mostrarModal.value = false
  renovacionAEditar.value = null
}

/**
 * Abre el modal de observaciones usando el repactado de la renovación como origen.
 *
 * @param {object} item Fila de renovación seleccionada.
 */
const verObservaciones = (item) => {
  renovacionObservadaId.value = item?.id ?? null
  showModalObservacion.value = true
}

/**
 * Cierra el modal de observaciones y limpia la fila seleccionada.
 */
const cerrarModalObservacion = () => {
  showModalObservacion.value = false
  renovacionObservadaId.value = null
}

/**
 * Vuelve a consultar el listado para reflejar lo guardado en el modal.
 */
const recargarRenovaciones = () => {
  filtrarRenovaciones(folioSeleccionado.value, mesSeleccionado.value, anioSeleccionado.value, empresaSeleccionada.value, domicilioSeleccionado.value)
}
</script>
