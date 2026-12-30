<template>
  <BaseModal :show="show" size="xl" @close="emit('close')">
    <template #title>
      <i
        :class="soloLectura ? 'bi bi-eye me-2' : repactadoData ? 'bi bi-pencil-square me-2' : 'bi bi-cloud-upload me-2'"></i>
      {{ soloLectura ? 'Ver Repactado' : repactadoData ? 'Editar Repactado' : 'Nuevo Repactado' }}
    </template>

    <template #body>
      <ul class="nav nav-tabs mb-3">
        <li class="nav-item">
          <button type="button" class="nav-link" :class="{ active: tabActiva === 'datos' }"
            @click="tabActiva = 'datos'">
            <i class="bi bi-card-text me-1"></i>Datos
          </button>
        </li>
        <li class="nav-item">
          <button type="button" class="nav-link" :class="{ active: tabActiva === 'conversacion' }"
            @click="tabActiva = 'conversacion'">
            <i class="bi bi-chat-dots me-1"></i>Conversación
          </button>
        </li>
      </ul>

      <div v-show="tabActiva === 'datos'" class="row tasaciones-body-scroll">
        <div class="contrato-seccion-header">
          <i class="bi bi-diagram-3"></i>
          <span>DATOS DEL CONTRATO</span>
        </div>
        <div class="col-md-2 form-group">
          <label for="rep-folio">Folio</label>
          <input id="rep-folio" type="text" class="form-control form-control-sm" :value="form.folio" disabled />
        </div>

        <div class="col-md-2 form-group">
          <label for="rep-estado">Estado</label>
          <select id="rep-estado" class="form-control form-control-sm" v-model="form.estadoId" :disabled="soloLectura">
            <option value="">Seleccione</option>
            <option v-for="opc in estados" :key="opc.id" :value="opc.id">{{ opc.estado }}</option>
          </select>
        </div>
        <div class="col-md-2 form-group">
          <label for="rep-cierre">Cierre</label>
          <input id="rep-cierre" type="date" class="form-control form-control-sm" :value="form.cierre" disabled />
        </div>
        <div class="col-md-3 form-group">
          <label for="rep-plazo">Plazo y Actualización</label>
          <input id="rep-plazo" type="text" class="form-control form-control-sm" v-model="form.plazoActualizacion"
            :disabled="soloLectura" autocomplete="off" />
        </div>
        <div class="col-md-3 form-group">
          <label for="rep-condicion">Condición</label>
          <select id="rep-condicion" class="form-control form-control-sm" v-model="form.condicion"
            :disabled="soloLectura">
            <option value="">Seleccione</option>
            <option v-for="opc in opcionesCondicion" :key="opc" :value="opc">{{ opc }}</option>
          </select>
        </div>
        <div class="col-md-3 form-group">
          <label for="rep-inicio-contrato">Inicio Contrato</label>
          <input id="rep-inicio-contrato" type="date" class="form-control form-control-sm" :value="form.inicioContrato"
            disabled />
        </div>
        <div class="col-md-3 form-group">
          <label for="rep-vencimiento-contrato">Vencimiento Contrato</label>
          <input id="rep-vencimiento-contrato" type="date" class="form-control form-control-sm"
            :value="form.vencimientoContrato" disabled />
        </div>
        <div class="col-md-3 form-group">
          <label for="rep-situacion">Situación</label>
          <select id="rep-situacion" class="form-control form-control-sm" v-model="form.situacion"
            :disabled="soloLectura">
            <option value="">Seleccione</option>
            <option v-for="opc in opcionesSituacion" :key="opc" :value="opc">{{ opc }}</option>
          </select>
        </div>
        <div class="col-md-12 form-group">
          <label for="rep-observaciones">Observaciones</label>
          <textarea id="rep-observaciones" class="form-control form-control-sm" v-model="form.observaciones"
            :disabled="soloLectura" autocomplete="off"></textarea>
        </div>

        <div class="contrato-seccion-header pt-3">
          <i class="bi bi-diagram-3"></i>
          <span>DATOS DEL INQUILINO</span>
        </div>
        <div class="col-md-4 form-group">
          <label for="rep-inquilino">Apellido y Nombre</label>
          <input id="rep-inquilino" type="text" class="form-control form-control-sm" :value="form.apellidoNombre"
            disabled />
        </div>
        <div class="col-md-2 form-group">
          <label for="rep-telefono">Teléfono</label>
          <input id="rep-telefono" type="text" class="form-control form-control-sm" :value="form.telefono" disabled />
        </div>

        <div class="col-md-2 form-group">
          <label for="rep-cuentaCorriente">Cuenta Corriente</label>
          <select id="rep-cuentaCorriente" class="form-control form-control-sm" v-model="form.cuentaCorriente"
            :disabled="soloLectura">
            <option value="">Seleccione</option>
            <option v-for="opc in opcionesCuentaCorriente" :key="opc" :value="opc">{{ opc }}</option>
          </select>
        </div>
        <div class="col-md-4 form-group">
          <label>Comentario</label>
          <textarea class="form-control form-control-sm" v-model="form.comentario" :disabled="soloLectura"
            rows="1"></textarea>
        </div>

        <div class="contrato-seccion-header pt-3">
          <i class="bi bi-diagram-3"></i>
          <span>DATOS DEL PROPIETARIO</span>
        </div>
        <div class="col-md-4 form-group">
          <label for="rep-propietario">Propietario</label>
          <input id="rep-propietario" type="text" class="form-control form-control-sm" :value="form.propietario"
            disabled />
        </div>
        <div class="col-md-2 form-group">
          <label for="rep-telefono-prop">Teléfono Propietario</label>
          <input id="rep-telefono-prop" type="text" class="form-control form-control-sm"
            :value="form.telefonoPropietario" disabled />
        </div>
        <div class="col-md-4 form-group">
          <label>Comentario</label>
          <textarea class="form-control form-control-sm" v-model="form.comentarioProp" :disabled="soloLectura"
            rows="1"></textarea>
        </div>

        <div class="contrato-seccion-header pt-3">
          <i class="bi bi-diagram-3"></i>
          <span>DATOS DE LA PROPIEDAD</span>
        </div>
        <div class="col-md-2 form-group">
          <label for="rep-cod-alquiler">Cod. Alquiler</label>
          <input id="rep-cod-alquiler" type="text" class="form-control form-control-sm" :value="form.codAlquiler"
            disabled />
        </div>
        <div class="col-md-2 form-group">
          <label for="rep-cod-venta">Cod. Venta</label>
          <input id="rep-cod-venta" type="text" class="form-control form-control-sm" :value="form.codVenta" disabled />
        </div>
        <div class="col-md-4 form-group">
          <label for="rep-direccion">Dirección</label>
          <input id="rep-direccion" type="text" class="form-control form-control-sm" :value="form.direccion" disabled />
        </div>
        <div class="col-md-2 form-group">
          <label for="rep-localidad">Localidad</label>
          <input id="rep-localidad" type="text" class="form-control form-control-sm" :value="form.localidad" disabled />
        </div>
        <div class="col-md-2 form-group">
          <label for="rep-tipo">Tipo</label>
          <input id="rep-tipo" type="text" class="form-control form-control-sm" :value="form.tipo" disabled />
        </div>
        <div class="col-md-4 form-group">
          <label for="rep-comodidades">Comodidades</label>
          <input id="rep-comodidades" type="text" class="form-control form-control-sm" :value="form.comodidades"
            disabled />
        </div>
        <div class="col-md-2 form-group d-flex align-items-end">
          <button type="button" class="btn btn-outline-primary btn-sm w-100" :disabled="!form.propiedadId"
            title="Abrir la ficha completa de la propiedad" @click="abrirPropiedadDetalle">
            <i class="bi bi-box-arrow-up-right me-1"></i>Más datos
          </button>
        </div>



        <div class="contrato-seccion-header pt-3">
          <i class="bi bi-diagram-3"></i>
          <span>VALORES</span>
        </div>
        <div class="col-md-2 form-group">
          <label for="rep-viejo">Viejo</label>
          <input id="rep-viejo" type="text" class="form-control form-control-sm" :value="formatearMonto(form.viejo)"
            disabled />
        </div>
        <div class="col-md-2 form-group">
          <label for="rep-cdoc">C/ Doc</label>
          <input id="rep-cdoc" type="text" class="form-control form-control-sm" :value="formatearMonto(form.cdoc)"
            disabled />
        </div>
        <div class="col-md-2 form-group">
          <label for="rep-reconocimiento">Reconocimiento</label>
          <input id="rep-reconocimiento" type="text" class="form-control form-control-sm"
            :value="formatearMonto(form.reconocimiento)" disabled />
        </div>
        <div class="col-md-2 form-group">
          <label for="rep-total">Total</label>
          <input id="rep-total" type="text" class="form-control form-control-sm" :value="formatearMonto(totalCalculado)"
            disabled />
        </div>
        <div class="col-md-2 form-group">
          <label for="rep-nuevo">Nuevo</label>
          <input id="rep-nuevo" type="text" class="form-control form-control-sm" v-model="form.nuevo"
            :disabled="soloLectura" autocomplete="off" />
        </div>
      </div>

      <div v-show="tabActiva === 'conversacion'" class="tasaciones-body-scroll">
        <ConversacionRepactado :repactado-id="repactadoData?.id ?? null" :activa="tabActiva === 'conversacion'"
          :solo-lectura="soloLectura" />
      </div>
    </template>

    <template #footer>
      <button v-if="!soloLectura" class="btn btn-primary btn-sm" @click="guardarRepactado" :disabled="guardando">
        <i :class="repactadoData ? 'bi bi-check-circle me-1' : 'bi bi-save me-1'"></i>
        {{ guardando ? 'Guardando...' : (repactadoData ? 'Actualizar' : 'Guardar') }}
      </button>
      <button v-else type="button" class="btn btn-secondary btn-sm" @click="emit('close')">
        Cerrar
      </button>
    </template>
  </BaseModal>

</template>

<script setup>
import BaseModal from '@/components/base/BaseModal.vue'
import { computed, reactive, ref, watch } from 'vue'
import { getEstadosRepactado, updateRepactado } from '@/Services/api/Contrato/Repactado.js'
import ConversacionRepactado from '@/components/Atcl/Repactado/ConversacionRepactado.vue'
import { useToast } from '@/composables/useToast'

const props = defineProps({
  show: {
    type: Boolean,
    default: false,
  },
  repactadoData: {
    type: Object,
    default: null,
  },
  soloLectura: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['close', 'repactadoGuardado'])

const opcionesCondicion = ['No Renueva', 'Renueva', 'Retiro']
const opcionesSituacion = ['Nuevo', 'Prop Retira', 'Prorroga', 'Reingresa']
const opcionesCuentaCorriente = ['Muy Buena', 'Buena', 'Mala', 'Deudor']

const estados = ref([])
const tabActiva = ref('datos')
const guardando = ref(false)
const { showError, handleApiError } = useToast()

const valoresIniciales = {
  id: null,
  propiedadId: null,
  folio: '',
  cuentaCorriente: '',
  estadoId: '',
  cierre: '',
  plazoActualizacion: '',
  condicion: '',
  inicioContrato: '',
  vencimientoContrato: '',
  situacion: '',
  observaciones: '',
  comentario: '',
  comentarioProp: '',
  apellidoNombre: '',
  telefono: '',
  direccion: '',
  localidad: '',
  tipo: '',
  comodidades: '',
  codAlquiler: '',
  codVenta: '',
  propietario: '',
  telefonoPropietario: '',
  viejo: null,
  cdoc: null,
  reconocimiento: null,
  nuevo: '',
}

const form = reactive({ ...valoresIniciales })

/**
 * Convierte un valor numérico o de texto a número, contemplando formatos
 * locales argentinos: coma como separador decimal y punto como separador de
 * miles (por ejemplo "1.234,56" o "1.234"). Devuelve 0 si el valor está vacío
 * o no puede interpretarse como número finito.
 *
 * @param {number|string|null|undefined} valor Valor a convertir.
 * @returns {number} Número resultante o 0.
 */
const parseNumero = (valor) => {
  if (valor === null || valor === undefined || valor === '') return 0
  if (typeof valor === 'number') return Number.isFinite(valor) ? valor : 0

  let texto = String(valor).trim()

  if (texto.includes(',') && texto.includes('.')) {
    texto = texto.replace(/\./g, '').replace(',', '.')
  } else if (texto.includes(',')) {
    texto = texto.replace(',', '.')
  } else if (/^\d{1,3}(\.\d{3})+$/.test(texto)) {
    texto = texto.replace(/\./g, '')
  }

  const numero = Number(texto)
  return Number.isFinite(numero) ? numero : 0
}

/**
 * Formatea un monto para mostrarlo con separador de miles y dos decimales en
 * formato es-AR. Los valores vacíos o nulos se muestran como cadena vacía.
 *
 * @param {number|string|null|undefined} valor Monto a formatear.
 * @returns {string} Monto formateado o cadena vacía.
 */
const formatearMonto = (valor) => {
  if (valor === null || valor === undefined || valor === '') return ''

  return parseNumero(valor).toLocaleString('es-AR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}

const totalCalculado = computed(
  () => parseNumero(form.viejo) + parseNumero(form.cdoc) - parseNumero(form.reconocimiento)
)

/**
 * Devuelve la fecha local actual en formato yyyy-mm-dd.
 * Se compensa el desfasaje de zona horaria de `toISOString`, que trabaja en UTC,
 * para que el día no se corra en horarios nocturnos.
 *
 * @returns {string} Fecha local en formato yyyy-mm-dd.
 */
const fechaHoy = () => {
  const hoy = new Date()
  const local = new Date(hoy.getTime() - hoy.getTimezoneOffset() * 60000)
  return local.toISOString().slice(0, 10)
}

// Al seleccionar un estado, si el repactado aún no tiene fecha de cierre se
// asigna la fecha de hoy como cierre.
watch(
  () => form.estadoId,
  (estadoId) => {
    if (estadoId && !form.cierre) {
      form.cierre = fechaHoy()
    }
  }
)

const resetForm = () => {
  Object.assign(form, valoresIniciales)
}

/**
 * Carga el catálogo de estados de repactado desde la API.
 * Si la petición falla, deja la lista vacía para no bloquear el modal.
 *
 * @returns {Promise<void>}
 */
const cargarEstados = async () => {
  try {
    const { data } = await getEstadosRepactado()
    estados.value = data.data || []
  } catch (error) {
    console.error('Error al cargar estados de repactado:', error)
    estados.value = []
  }
}

/**
 * Carga en el formulario los datos del repactado seleccionado.
 *
 * En modo edición el campo Observaciones arranca siempre vacío para permitir
 * cargar una observación nueva: el historial de observaciones se consulta en el
 * modal de observaciones y el backend registra una nueva versión con lo enviado.
 * En modo solo lectura se conserva la observación actual del repactado.
 *
 * @param {Object} datos Datos del repactado a mostrar o editar.
 */
const cargarDatosEdicion = (datos) => {
  const estado = estados.value.find((opc) => opc.estado === datos.estado)

  form.id = datos.id ?? null
  form.propiedadId = datos.propiedadId ?? null
  form.folio = datos.folio ?? ''
  form.cuentaCorriente = datos.cuentaCorriente ?? ''
  form.estadoId = datos.estadoId ?? estado?.id ?? ''
  form.cierre = datos.cierre ?? ''
  form.plazoActualizacion = datos.plazoActualizacion ?? ''
  form.condicion = datos.condicion ?? ''
  form.inicioContrato = datos.inicioContrato ?? ''
  form.vencimientoContrato = datos.vencimientoContrato ?? ''
  form.situacion = datos.situacion ?? ''
  // En edición no se precarga la observación anterior: debe iniciar vacía para
  // cargar una nueva. En solo lectura se mantiene la observación actual.
  form.observaciones = props.soloLectura ? (datos.observaciones ?? '') : ''
  form.comentario = datos.comentario ?? ''
  form.comentarioProp = datos.comentarioProp ?? ''
  form.apellidoNombre = datos.apellidoNombre ?? ''
  form.telefono = datos.telefono ?? ''
  form.direccion = datos.direccion ?? ''
  form.localidad = datos.localidad ?? ''
  form.tipo = datos.tipo ?? ''
  form.comodidades = datos.comodidades ?? ''
  form.codAlquiler = datos.codAlquiler ?? ''
  form.codVenta = datos.codVenta ?? ''
  form.propietario = datos.propietario ?? ''
  form.telefonoPropietario = datos.telefonoPropietario ?? ''
  form.viejo = datos.viejo ?? null
  form.cdoc = datos.montoDocumento ?? null
  form.reconocimiento = datos.reconocimiento ?? null
  form.nuevo = datos.nuevo ?? ''
}

// Token de carga para descartar respuestas de estados que lleguen tarde
// cuando el modal se cerró o cambió el repactado mientras se resolvía la petición.
let versionCarga = 0

watch(
  [() => props.show, () => props.repactadoData, () => props.soloLectura],
  async ([isShown]) => {
    if (!isShown) return

    const version = ++versionCarga
    const repactadoActual = props.repactadoData

    // El formulario se reinicia/carga de forma sincrónica antes de esperar la
    // carga de estados, para que no queden datos de la apertura anterior si el
    // usuario guarda mientras la petición sigue pendiente.
    tabActiva.value = 'datos'
    if (repactadoActual) {
      cargarDatosEdicion(repactadoActual)
    } else {
      resetForm()
    }

    await cargarEstados()

    // Si el modal se cerró, se reabrió o cambió el repactado durante el await,
    // descartamos esta resolución para no pisar el estado más reciente.
    if (version !== versionCarga) return
    if (!props.show || props.repactadoData !== repactadoActual) return
    if (!repactadoActual) return

    // Si el estado quedó vacío (porque los estados no estaban en memoria al
    // cargar el formulario), se completa con el estado recién cargado sin
    // sobreescribir lo que el usuario haya podido seleccionar mientras tanto.
    if (!form.estadoId) {
      const estado = estados.value.find((opc) => opc.estado === repactadoActual.estado)
      const estadoId = estado?.id ?? repactadoActual.estadoId ?? ''
      if (estadoId !== '') {
        form.estadoId = estadoId
      }
    }
  },
  { immediate: true }
)

/**
 * Abre la ficha completa de la propiedad asociada al repactado en una pestaña nueva.
 * Se usa una pestaña nueva para no perder el listado de repactados desde el que se abrió el modal.
 */
const abrirPropiedadDetalle = () => {
  if (!form.propiedadId) {
    showError('El repactado no tiene una propiedad asociada.')
    return
  }

  window.open(`/propiedad-detalle/${form.propiedadId}`, '_blank')
}

/**
 * Valida el formulario y envía la actualización del repactado a la API.
 * Al confirmarse emite `repactadoGuardado` con el repactado actualizado y
 * `close`; los errores se informan mediante el toast de la aplicación.
 *
 * @returns {Promise<void>}
 */
const guardarRepactado = async () => {
  if (!form.id) {
    showError('No hay un repactado cargado para actualizar.')
    return
  }

  if (!form.estadoId) {
    showError('Seleccione un estado.')
    return
  }

  guardando.value = true

  try {
    const payload = {
      id: form.id,
      estado: form.estadoId,
      cuenta_corriente: form.cuentaCorriente || null,
      plazo_y_actualizacion_contrato: form.plazoActualizacion || null,
      condicion: form.condicion || null,
      situacion: form.situacion || null,
      // Una observación vacía o de solo espacios se envía como null para no
      // registrar una versión sin contenido en el historial.
      observaciones_estado:
        typeof form.observaciones === 'string' && form.observaciones.trim() ? form.observaciones : null,
      comentario_inq: form.comentario || null,
      comentario_prop: form.comentarioProp || null,
      nuevo_valor_alquiler: form.nuevo === '' ? null : parseNumero(form.nuevo),
      monto_documento: parseNumero(form.cdoc),
      reconocimiento: parseNumero(form.reconocimiento),
    }

    const { data } = await updateRepactado(payload)
    emit('repactadoGuardado', data.data)
    emit('close')
  } catch (error) {
    handleApiError(error)
    console.error('Error al guardar repactado:', error)
  } finally {
    guardando.value = false
  }
}
</script>
