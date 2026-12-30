<template>
  <NavComponent />
  <!-- Aseguramos que el contenido empiece debajo del Nav -->

  <div class="row mx-1">
    <div class="col-lg-6 p-0">
      <div class="card">
        <div class="card-header d-flex card-header-tasaciones">
          <i class="bi bi-cloud-upload me-2"></i>
          <p>Cargar Repactado</p>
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
                @click="cargarRepactado(mesSeleccionado, anioSeleccionado, empresaSeleccionada)">Cargar</button>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div class="col-lg-6 pl-1">
      <div class="card">
        <div class="card-header d-flex card-header-tasaciones">
          <i class="bi bi-funnel me-2"></i>
          <p>Filtrar Repactado</p>
        </div>
        <div class="card-body">
          <div class="row g-2 align-items-end">
            <div class="col-2 form-group">
              <label>Folio</label>
              <input type="number" class="form-control form-control-sm" v-model.number="folioSeleccionado"
                :min="FOLIO_MINIMO" :max="FOLIO_MAXIMO">
            </div>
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

            <div class="col-2">
              <button class="btn btn-primary w-100 btn-sm"
                @click="filtrarRepactado(folioSeleccionado, mesSeleccionado, anioSeleccionado, empresaSeleccionada)">Buscar</button>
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
        <p class="mb-0">Listado de Repactado</p>
      </div>
      <div class="tasaciones-leyenda-estados ms-auto" aria-label="Referencias de estado">
        <span class="tasaciones-leyenda-estado tasaciones-leyenda-estado--repactado-cerrado">
          <i class="tasaciones-leyenda-color" aria-hidden="true"></i> Cerrado
        </span>
        <span class="tasaciones-leyenda-estado tasaciones-leyenda-estado--repactado-reingresa">
          <i class="tasaciones-leyenda-color" aria-hidden="true"></i> Reingresa
        </span>
        <span class="tasaciones-leyenda-estado tasaciones-leyenda-estado--repactado-retira-prop">
          <i class="tasaciones-leyenda-color" aria-hidden="true"></i> Retira Prop
        </span>
      </div>
    </div>
    <div class="card-body">
      <div class="table-responsive repactado_tabla_contenedor">
        <table id="tablaRepactado" class="table table-striped table-hover proceso_reserva_table text-center align-middle">
          <thead>
            <tr>
              <th>Folio</th>
              <th>Estado</th>
              <th>Condicion</th>
              <th>Situacion</th>
              <th>Apellido y Nombre</th>
              <th>Telefono Inq</th>
              <th>Direccion</th>
              <th>Tipo</th>
              <th>Propietario</th>
              <th>Telefono</th>
              <th class="acciones-tasaciones">Acciones</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in repactados" :key="item.id">
              <td><span :class="claseFolioPorEstado(item.estado)">{{ item.folio ?? '-' }}</span></td>
              <td>{{ item.estado || '-' }}</td>
              <td>{{ item.condicion || '-' }}</td>
              <td>{{ item.situacion || '-' }}</td>
              <td>{{ item.apellidoNombre || '-' }}</td>
              <td>{{ item.telefono || '-' }}</td>
              <td>{{ item.direccion || '-' }}</td>
              <td>{{ item.tipo || '-' }}</td>
              <td>{{ item.propietario || '-' }}</td>
              <td>{{ item.telefonoPropietario || '-' }}</td>
              <td>
                <button type="button" class="btn btn-outline-primary btn-sm px-2 py-1 shadow-sm me-1"
                  title="Editar repactado" aria-label="Editar repactado" @click="editarRepactado(item)">
                  <i class="bi bi-pencil-square"></i>
                </button>
                <button type="button" class="btn btn-outline-secondary btn-sm px-2 py-1 shadow-sm"
                  title="Ver observaciones" aria-label="Ver observaciones" @click="verObservaciones(item)">
                  <i class="bi bi-eye"></i>
                </button>
              </td>
            </tr>
            <tr v-if="repactados.length === 0">
              <td colspan="13" class="text-muted py-3">
                No se encontraron registros de repactado.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

  </div>

  <ModalRepactado :show="mostrarModal" :repactado-data="repactadoAEditar"
    @close="cerrarModal" @repactadoGuardado="recargarRepactados" />
  <ModalObservacionesRescicion :show="showModalObservacion" :id="repactadoObservadoId" origen="repactado"
    @close="cerrarModalObservacion" />

</template>

<script setup>
import { ref, onMounted } from 'vue'
import NavComponent from '../../../components/NavComponent.vue'
import ModalRepactado from '../../../components/Atcl/Repactado/ModalRepactado.vue'
import ModalObservacionesRescicion from '@/components/Dpto/Resciciones/ModalObservacionesRescicion.vue'
import { useToast } from '@/composables/useToast'
import { getRepactadoMes, getRepactadoFiltrado } from '@/Services/api/Contrato/Repactado.js'

const { showError, showSuccess, showWarning, handleApiError } = useToast()

const mostrarModal = ref(false)
const repactadoAEditar = ref(null)
const showModalObservacion = ref(false)
const repactadoObservadoId = ref(null)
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

onMounted(() => {
  filtrarRepactado(folioSeleccionado.value, mesSeleccionado.value, anioSeleccionado.value, empresaSeleccionada.value)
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

// Repactados que actualmente se muestran en el listado.
const repactados = ref([])

/**
 * Valida el período y la empresa, y solicita a la API los repactados del mes.
 * Solo informa el resultado con toasts: no modifica el listado mostrado.
 *
 * @param {number|string} mes Mes a consultar (1 a 12).
 * @param {number|string} anio Año a consultar.
 * @param {number|string} empresa Empresa seleccionada (1 a 3).
 * @returns {Promise<void>}
 */
const cargarRepactado = async (mes, anio, empresa) => {
  if (!validarEmpresa(empresa)) return
  if (!validarPeriodo(mes, anio)) return
  try {
    const { data } = await getRepactadoMes(mes, anio, empresa)
    const resultados = data?.data ?? []

    if (resultados.length === 0) {
      showWarning(
        `No se encontraron repactados para ${meses.value[Number(mes) - 1]} ${anio} en ${nombresEmpresas[Number(empresa)]}.`
      )
      return
    }

    showSuccess('Repactados cargados correctamente.')
  } catch (error) {
    handleApiError(error)
  }
}

/**
 * Valida los filtros y actualiza el listado con los repactados devueltos por la API.
 * Si no hay resultados, vacía la tabla para no dejar filas de una consulta anterior.
 *
 * @param {number|string|null} folio Folio a filtrar; vacío para todo el período.
 * @param {number|string} mes Mes a filtrar (1 a 12).
 * @param {number|string} anio Año a filtrar.
 * @param {number|string} empresa Empresa seleccionada (1 a 3).
 * @returns {Promise<void>}
 */
const filtrarRepactado = async (folio, mes, anio, empresa) => {
  if (!validarEmpresa(empresa)) return
  if (!validarPeriodo(mes, anio)) return
  if (!validarFolio(folio)) return

  try {
    const { data } = await getRepactadoFiltrado(folio, mes, anio, empresa)
    const resultados = data?.data ?? []

    if (resultados.length === 0) {
      repactados.value = []
      showWarning(
        `No se encontraron repactados para ${meses.value[Number(mes) - 1]} ${anio} en ${nombresEmpresas[Number(empresa)]}.`
      )
      return
    }

    repactados.value = resultados
    showSuccess('Repactados encontrados correctamente.')
  } catch (error) {
    handleApiError(error)
  }
}


/**
 * Abre el modal de edición con la fila de repactado seleccionada.
 *
 * @param {Object} item Fila de repactado seleccionada.
 */
const editarRepactado = (item) => {
  repactadoAEditar.value = item
  mostrarModal.value = true
}

/**
 * Cierra el modal de edición y limpia la fila seleccionada.
 */
const cerrarModal = () => {
  mostrarModal.value = false
  repactadoAEditar.value = null
}

/**
 * Abre el modal de observaciones usando el repactado seleccionado como origen.
 *
 * @param {Object} item Fila de repactado seleccionada.
 */
const verObservaciones = (item) => {
  repactadoObservadoId.value = item?.id ?? null
  showModalObservacion.value = true
}

/**
 * Cierra el modal de observaciones y limpia la fila seleccionada.
 */
const cerrarModalObservacion = () => {
  showModalObservacion.value = false
  repactadoObservadoId.value = null
}

/**
 * Devuelve la clase CSS del folio según el estado real del repactado.
 * Normaliza el estado con trim y minúsculas; los estados no reconocidos
 * (por ejemplo Renegociado) o vacíos quedan sin color.
 *
 * @param {string|null|undefined} estado Estado del repactado.
 * @returns {string}
 */
const claseFolioPorEstado = (estado) => {
  if (typeof estado !== 'string') return ''

  switch (estado.trim().toLowerCase()) {
    case 'cerrado':
      return 'tasaciones-folio--repactado-cerrado'
    case 'reingresa':
      return 'tasaciones-folio--repactado-reingresa'
    case 'retira prop':
      return 'tasaciones-folio--repactado-retira-prop'
    default:
      return ''
  }
}

const recargarRepactados = () => {
  // Vuelve a traer el listado para reflejar lo que se guardó en el modal.
  filtrarRepactado(folioSeleccionado.value, mesSeleccionado.value, anioSeleccionado.value, empresaSeleccionada.value)
}
</script>
