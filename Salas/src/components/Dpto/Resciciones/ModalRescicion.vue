<template>
  <BaseModal :show="show" size="" @close="$emit('close')">
    <template #title>
      <i class="bi bi-pencil-square me-2"></i>Editar Rescisión
    </template>

    <template #body>
      <div class="row">
        <div class="col-md-4 form-group">
          <label for="resc-fecha-verificacion">Fecha Verificación</label>
          <input id="resc-fecha-verificacion" type="date" class="form-control form-control-sm"
            v-model="form.fecha_verificacion" />
        </div>
        <div class="col-md-4 form-group">
          <label for="resc-verificado">Verificado</label>
          <select id="resc-verificado" class="form-select form-select-sm" v-model="form.verificado">
            <option value="">Seleccionar</option>
            <option v-for="usuario in usuarios" :key="usuario.value" :value="usuario.value">
              {{ usuario.username }}
            </option>
          </select>
        </div>
        <div class="col-md-4 form-group">
          <label for="resc-fecha-cierre">Fecha de Cierre</label>
          <input id="resc-fecha-cierre" type="date" class="form-control form-control-sm"
            v-model="form.fecha_cierre" />
        </div>
        <div class="col-md-12 form-group">
          <label for="resc-observacion">Observación</label>
          <textarea id="resc-observacion" class="form-control form-control-sm" rows="3"
            v-model="form.observacion"></textarea>
        </div>
      </div>
    </template>

    <template #footer>
      <button type="button" class="btn btn-secondary btn-sm" @click="$emit('close')">Cancelar</button>
      <button type="button" class="btn btn-primary btn-sm" :disabled="guardando" @click="guardarCambios">
        {{ guardando ? 'Guardando...' : 'Guardar Cambios' }}
      </button>
    </template>
  </BaseModal>
</template>

<script setup>
import { ref, watch } from 'vue'
import BaseModal from '@/components/base/BaseModal.vue'
import { getUsuariosDpto } from '@/Services/api/Dpto/Inventario'
import { updateRescicion } from '@/Services/api/Contrato/Rescicion.js'
import { useToast } from '@/composables/useToast'

const props = defineProps({
  show: {
    type: Boolean,
    default: false,
  },
  rescicionData: {
    type: Object,
    default: null,
  },
})

const emit = defineEmits(['close', 'rescicionGuardada'])

const { showSuccess, showError, handleApiError } = useToast()

const usuarios = ref([])
const guardando = ref(false)
const form = ref({
  fecha_verificacion: '',
  verificado: '',
  fecha_cierre: '',
  observacion: '',
})

/**
 * Carga los usuarios del Departamento Técnico para el selector de verificados.
 *
 * Cada opción usa `id_usuario` como valor, que es lo que se guarda en la tabla.
 */
const cargarUsuarios = async () => {
  try {
    const { data } = await getUsuariosDpto()
    const registros = data?.data ?? data?.resultado ?? data ?? []

    usuarios.value = registros.map((u) => ({
      value: u.id_usuario ?? u.usuario?.id ?? '',
      username: u.usuario?.username ?? u.username ?? 'Sin usuario',
    }))
  } catch (error) {
    console.error('Error al cargar usuarios del Departamento Técnico:', error)
    usuarios.value = []
  }
}

/**
 * Completa el formulario con los datos de la rescisión seleccionada.
 *
 * @param {object|null} datos Fila del listado.
 */
const cargarDatos = (datos) => {
  form.value = {
    fecha_verificacion: datos?.fechaVerificacion ?? '',
    verificado: datos?.verificadoId ?? '',
    fecha_cierre: datos?.fechaCierre ?? '',
    observacion: datos?.observacion ?? '',
  }
}

watch(
  () => props.show,
  async (isShown) => {
    if (!isShown) return

    cargarDatos(props.rescicionData)
    await cargarUsuarios()
  },
  { immediate: true }
)

/**
 * Envía los cuatro campos editables al endpoint updateRescicion.
 */
const guardarCambios = async () => {
  if (!props.rescicionData?.id) {
    showError('No hay una rescisión cargada para actualizar.')
    return
  }

  guardando.value = true

  try {
    const payload = {
      id: props.rescicionData.id,
      fecha_verificacion: form.value.fecha_verificacion || null,
      verificado: form.value.verificado === '' ? null : form.value.verificado,
      fecha_cierre: form.value.fecha_cierre || null,
      observacion: form.value.observacion || null,
    }

    const { data } = await updateRescicion(payload)
    showSuccess(data?.message || 'Rescisión actualizada correctamente.')
    emit('rescicionGuardada', data?.data)
    emit('close')
  } catch (error) {
    handleApiError(error)
    console.error('Error al actualizar rescisión:', error)
  } finally {
    guardando.value = false
  }
}
</script>
