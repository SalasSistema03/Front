<template>
  <BaseModal :show="show" size="xl" @close="emit('close')">
    <template #title>
      <i class="bi bi-pencil-square me-2"></i>Editar Renovación
    </template>

    <template #body>
      <div class="row tasaciones-body-scroll">
        <div class="contrato-seccion-header">
          <i class="bi bi-diagram-3"></i>
          <span>DATOS DEL REPACTADO</span>
        </div>
        <div class="col-md-2 form-group">
          <label for="ren-folio">Folio</label>
          <input id="ren-folio" type="text" class="form-control form-control-sm" :value="repactado.folio" disabled />
        </div>
        <div class="col-md-2 form-group">
          <label for="ren-vencimiento-contrato">Vencimiento Contrato</label>
          <input id="ren-vencimiento-contrato" type="text" class="form-control form-control-sm"
            :value="formatDate(repactado.vencimientoContrato)" disabled />
        </div>
        <div class="col-md-2 form-group">
          <label for="ren-estado">Estado</label>
          <input id="ren-estado" type="text" class="form-control form-control-sm" :value="repactado.estado" disabled />
        </div>
        <div class="col-md-2 form-group">
          <label for="ren-cuenta-corriente">Cuenta Corriente</label>
          <input id="ren-cuenta-corriente" type="text" class="form-control form-control-sm"
            :value="repactado.cuentaCorriente" disabled />
        </div>
        <div class="col-md-4 form-group">
          <label for="ren-domicilio">Domicilio</label>
          <input id="ren-domicilio" type="text" class="form-control form-control-sm" :value="domicilioRepactado"
            disabled />
        </div>
        <div class="col-md-4 form-group">
          <label for="ren-inquilino">Inquilino</label>
          <input id="ren-inquilino" type="text" class="form-control form-control-sm"
            :value="repactado.apellidoNombre" disabled />
        </div>
        <div class="col-md-4 form-group">
          <label for="ren-propietario">Propietario</label>
          <input id="ren-propietario" type="text" class="form-control form-control-sm"
            :value="repactado.propietario" disabled />
        </div>
        <div class="col-md-2 form-group">
          <label for="ren-nuevo-valor">Nuevo Valor Alquiler</label>
          <input id="ren-nuevo-valor" type="text" class="form-control form-control-sm" :value="repactado.nuevo"
            disabled />
        </div>
        <div class="col-md-2 form-group">
          <label for="ren-gestor">Gestor Repactado</label>
          <input id="ren-gestor" type="text" class="form-control form-control-sm"
            :value="repactado.gestorRepactado" disabled />
        </div>
        <div class="col-md-3 form-group">
          <label for="ren-condicion">Condición</label>
          <input id="ren-condicion" type="text" class="form-control form-control-sm" :value="repactado.condicion"
            disabled />
        </div>
        <div class="col-md-3 form-group">
          <label for="ren-situacion">Situación</label>
          <input id="ren-situacion" type="text" class="form-control form-control-sm" :value="repactado.situacion"
            disabled />
        </div>

        <div class="contrato-seccion-header pt-3">
          <i class="bi bi-arrow-repeat"></i>
          <span>DATOS DE LA RENOVACIÓN</span>
        </div>
        <div class="col-md-3 form-group">
          <label for="ren-pedido-documentacion">Pedido de Documentación</label>
          <input id="ren-pedido-documentacion" type="date" class="form-control form-control-sm"
            v-model="form.pedidoDocumentacion" />
        </div>
        <div class="col-md-3 form-group">
          <label for="ren-documentacion-completa">Documentación Completa</label>
          <input id="ren-documentacion-completa" type="date" class="form-control form-control-sm"
            v-model="form.documentacionCompleta" />
        </div>
        <div class="col-md-3 form-group">
          <label for="ren-fecha-preaprobacion">Fecha Pre Aprobación</label>
          <input id="ren-fecha-preaprobacion" type="date" class="form-control form-control-sm"
            v-model="form.fechaPreAprobacion" />
        </div>
        <div class="col-md-3 form-group">
          <label for="ren-fecha-confeccion-contrato">Fecha Confección de Contrato</label>
          <input id="ren-fecha-confeccion-contrato" type="date" class="form-control form-control-sm"
            v-model="form.fechaConfeccionContrato" />
        </div>
        <div class="col-md-4 form-group">
          <label for="ren-estado-carpeta">Estado de la Carpeta</label>
          <select id="ren-estado-carpeta" class="form-select form-select-sm" v-model="form.estadoCarpeta">
            <option value="">Seleccione</option>
            <option v-for="opcion in opcionesEstadoCarpeta" :key="opcion" :value="opcion">{{ opcion }}</option>
          </select>
        </div>
        <div class="col-md-12 form-group">
          <label for="ren-observaciones">Observaciones</label>
          <textarea id="ren-observaciones" class="form-control form-control-sm" rows="3"
            v-model="form.observaciones"></textarea>
        </div>
      </div>
    </template>

    <template #footer>
      <button type="button" class="btn btn-secondary btn-sm" @click="emit('close')">Cancelar</button>
      <button type="button" class="btn btn-primary btn-sm" :disabled="guardando" @click="guardarRenovacion">
        <i class="bi bi-check-circle me-1"></i>
        {{ guardando ? 'Guardando...' : 'Guardar Cambios' }}
      </button>
    </template>
  </BaseModal>
</template>

<script setup>
import { computed, reactive, ref, watch } from 'vue'
import BaseModal from '@/components/base/BaseModal.vue'
import { updateRenovacion } from '@/Services/api/Contrato/Renovacion.js'
import { useDateFormatter } from '@/composables/useDateFormatter'
import { useToast } from '@/composables/useToast'

/**
 * Opciones canónicas aceptadas por el backend para `estado_carpeta`.
 */
const opcionesEstadoCarpeta = [
  'SIN CONTRATO',
  'A LA FIRMA',
  'FIRMADO',
  'ARCHIVADO',
  'PENDIENTE DOCUMENTACION',
  'PENDIENTE DE CONTROL',
  'PRE APROBADO',
]

const props = defineProps({
  show: {
    type: Boolean,
    default: false,
  },
  renovacionData: {
    type: Object,
    default: null,
  },
})

const emit = defineEmits(['close', 'renovacionGuardada'])

const { formatDate, formatDateForInput } = useDateFormatter()
const { showSuccess, showError, handleApiError } = useToast()

const guardando = ref(false)

const valoresIniciales = {
  id: null,
  pedidoDocumentacion: '',
  documentacionCompleta: '',
  fechaPreAprobacion: '',
  fechaConfeccionContrato: '',
  estadoCarpeta: '',
  observaciones: '',
}

const form = reactive({ ...valoresIniciales })

/**
 * Datos del repactado asociado que se muestran solo en lectura.
 */
const repactado = computed(() => props.renovacionData ?? {})

/**
 * Domicilio completo que llega desde el backend; prioriza `domicilioCompleto`
 * y cae a `direccion` o al alias `domicilio`.
 */
const domicilioRepactado = computed(() => props.renovacionData?.domicilioCompleto
  ?? props.renovacionData?.direccion
  ?? props.renovacionData?.domicilio
  ?? '')

/**
 * Normaliza un valor de fecha de la API para un input `type="date"`.
 * Reemplaza el separador ISO `T` para reutilizar `formatDateForInput`.
 *
 * @param {string|null|undefined} valor Fecha recibida desde la API.
 * @returns {string} Fecha en formato yyyy-mm-dd o cadena vacía.
 */
const normalizarFechaInput = (valor) => {
  if (valor === null || valor === undefined || valor === '') return ''
  return formatDateForInput(String(valor).replace('T', ' '))
}

/**
 * Completa el formulario editable con la última versión de renovación de la fila.
 *
 * @param {object|null} datos Fila de renovación seleccionada.
 */
const cargarDatos = (datos) => {
  form.id = datos?.id ?? null
  form.pedidoDocumentacion = normalizarFechaInput(datos?.pedidoDocumentacion)
  form.documentacionCompleta = normalizarFechaInput(datos?.documentacionCompleta)
  form.fechaPreAprobacion = normalizarFechaInput(datos?.fechaPreAprobacion)
  form.fechaConfeccionContrato = normalizarFechaInput(datos?.fechaConfeccionContrato)
  form.estadoCarpeta = datos?.estadoCarpeta ?? ''
  // Cada guardado registra una versión nueva de la renovación; las
  // observaciones anteriores quedan en el historial y el campo arranca vacío
  // para cargar una observación nueva.
  form.observaciones = ''
}

/**
 * Reinicia el formulario editable a sus valores por defecto.
 */
const resetForm = () => {
  Object.assign(form, valoresIniciales)
}

watch(
  () => props.show,
  (isShown) => {
    if (!isShown) return

    if (props.renovacionData) {
      cargarDatos(props.renovacionData)
    } else {
      resetForm()
    }
  },
  { immediate: true }
)

/**
 * Envía al backend los campos editables de la renovación.
 * El `id` corresponde al repactado y no se modifican sus datos.
 */
const guardarRenovacion = async () => {
  if (!form.id) {
    showError('No hay una renovación cargada para actualizar.')
    return
  }

  guardando.value = true

  try {
    const payload = {
      id: form.id,
      pedido_documentacion: form.pedidoDocumentacion || null,
      documentacion_completa: form.documentacionCompleta || null,
      fecha_preaprobacion: form.fechaPreAprobacion || null,
      fecha_confeccion_contrato: form.fechaConfeccionContrato || null,
      estado_carpeta: form.estadoCarpeta || null,
      observaciones: form.observaciones || null,
    }

    const { data } = await updateRenovacion(payload)
    showSuccess(data?.message || 'Renovación actualizada correctamente.')
    emit('renovacionGuardada', data?.data)
    emit('close')
  } catch (error) {
    handleApiError(error)
    console.error('Error al actualizar renovación:', error)
  } finally {
    guardando.value = false
  }
}
</script>
